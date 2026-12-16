import { statsDb } from "./db";
import { ensureSiteEvents } from "./site-stats";
import { nestDb } from "./nest";
import { subscriberCount } from "./subscribers";

export const TZ = "Asia/Ho_Chi_Minh";

// List prices in USD (website pricing table), used only for an estimated revenue figure.
export const PLAN_PRICE = { monthly: 5, yearly: 50, yearly_pro: 60 };
export const PLAN_LABEL = { monthly: "Monthly", yearly: "Yearly", yearly_pro: "Yearly Pro", trial: "Dùng thử" };
// Live Paddle price ids; any other price id on a license is a sandbox (test) purchase.
const LIVE_PRICES = ["pri_01m7qg72fmshh1rbjncv4t5ywd", "pri_01m7qg72k6fhnz3e50yt55wf6k", "pri_01m7qg72p299r0vcmdm7ecqs9v"];

function dayKeys(days, now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  const out = [];
  for (let i = days - 1; i >= 0; i--) out.push(fmt.format(new Date(now.getTime() - i * 86400000)));
  return out;
}

function maskEmail(email) {
  const e = String(email || "");
  const at = e.indexOf("@");
  if (at < 1) return e ? "***" : "";
  return e.slice(0, Math.min(2, at)) + "***" + e.slice(at);
}

// Fails with a readable error instead of leaving the page loading forever.
// A postgres.js query passed in is also cancelled on the server, so an abandoned query
// does not keep the database busy (and slow down the next attempt).
function withTimeout(promise, ms, what) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => {
        if (promise && typeof promise.cancel === "function") promise.cancel();
        reject(new Error(what + " took longer than " + ms / 1000 + "s"));
      }, ms);
    })
  ]).finally(() => clearTimeout(timer));
}

// Runs fn(tx) in a transaction whose statements the DATABASE stops after `ms`
// (SET LOCAL statement_timeout), so a slow query never keeps running after the page gave up,
// even when a cancel request cannot get through the connection pooler.
// Logs how long each step took, to find the slow one in the Vercel logs.
async function timed(sql, ms, what, fn) {
  const started = Date.now();
  try {
    const result = await withTimeout(sql.begin(async (tx) => {
      await tx.unsafe("SET LOCAL statement_timeout = " + Math.floor(ms));
      return fn(tx);
    }), ms + 3000, what);
    console.log("stats: " + what + " " + (Date.now() - started) + "ms");
    return result;
  } catch (e) {
    console.error("stats: " + what + " failed after " + (Date.now() - started) + "ms: " + ((e && e.message) || e));
    if (e && e.code === "57014") throw new Error(what + " took longer than " + ms / 1000 + "s");
    throw e;
  }
}

// Website figures come from a daily rollup instead of the raw site_events rows:
// a finished day (Vietnam time) never changes, so it is summarised once into site_daily
// and every later page load only adds up a few hundred small rows. Only today is read live.
// Visitor ids are salted per day, so daily visitor counts add up across days.
// Each row: day, dimension, up to three keys (a, b, c), events (n) and distinct visitors (v).
let rollupReady = null;
function ensureRollup(sql) {
  if (!rollupReady) {
    rollupReady = sql.unsafe(`
      CREATE TABLE IF NOT EXISTS site_daily (
        d DATE NOT NULL,
        dim TEXT NOT NULL,
        a TEXT NOT NULL DEFAULT '',
        b TEXT NOT NULL DEFAULT '',
        c TEXT NOT NULL DEFAULT '',
        n INTEGER NOT NULL,
        v INTEGER NOT NULL,
        PRIMARY KEY (d, dim, a, b, c)
      );
      CREATE TABLE IF NOT EXISTS site_daily_done (d DATE PRIMARY KEY);`).catch((e) => { rollupReady = null; throw e; });
  }
  return rollupReady;
}

// The rollup rows for events in [fromTs, toTs).
function rollupRows(sql, fromTs, toTs) {
  return sql`
    WITH s AS MATERIALIZED (
      SELECT (at AT TIME ZONE ${TZ})::date AS d, type, path, label, referrer_host, country, region, city, device, visitor
      FROM site_events WHERE at >= ${fromTs} AND at < ${toTs})
    SELECT d, 'type' AS dim, type AS a, '' AS b, '' AS c, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v FROM s GROUP BY d, type
    UNION ALL SELECT d, 'country', country, '', '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'pageview' GROUP BY d, country
    UNION ALL SELECT d, 'city', country, region, city, COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'pageview' AND city <> '' GROUP BY d, country, region, city
    UNION ALL SELECT d, 'page', path, '', '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'pageview' GROUP BY d, path
    UNION ALL SELECT d, 'referrer', referrer_host, '', '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'pageview' AND referrer_host <> '' GROUP BY d, referrer_host
    UNION ALL SELECT d, 'device', device, '', '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'pageview' GROUP BY d, device
    UNION ALL SELECT d, 'download', path, label, '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type = 'download' GROUP BY d, path, label
    UNION ALL SELECT d, 'checkout', type, label, '', COUNT(*), COUNT(DISTINCT visitor) FROM s WHERE type IN ('checkout_open', 'checkout_done') GROUP BY d, type, label`;
}

const vnMidnight = (day) => new Date(day + "T00:00:00+07:00");
const ROLLUP_CHUNK_DAYS = 7;

// Summarises every finished day of the range that is not in site_daily yet, a week per statement.
// Normally there is nothing to do, or only yesterday.
async function fillRollup(sql, keys) {
  const finished = keys.slice(0, -1);
  if (!finished.length) return;
  const done = await timed(sql, 15000, "Reading the daily summary",
    (tx) => tx`SELECT to_char(d, 'YYYY-MM-DD') AS d FROM site_daily_done WHERE d >= ${finished[0]}`);
  const have = new Set(done.map((r) => r.d));
  const missing = finished.filter((d) => !have.has(d));
  for (let i = 0; i < missing.length; i += ROLLUP_CHUNK_DAYS) {
    const chunk = missing.slice(i, i + ROLLUP_CHUNK_DAYS);
    const next = new Date(vnMidnight(chunk[chunk.length - 1]).getTime() + 86400000);
    // Days already summarised in between are skipped by ON CONFLICT, so a chunk may span a gap.
    await timed(sql, 25000, "Summarising " + chunk[0] + " to " + chunk[chunk.length - 1], async (tx) => {
      await tx`SET LOCAL work_mem = '32MB'`;
      await tx`INSERT INTO site_daily (d, dim, a, b, c, n, v) ${rollupRows(tx, vnMidnight(chunk[0]), next)} ON CONFLICT DO NOTHING`;
      await tx`INSERT INTO site_daily_done ${tx(chunk.map((d) => ({ d })), "d")} ON CONFLICT DO NOTHING`;
    });
  }
}

// Every section of the dashboard in ONE statement (one round trip to the database).
// The API runs far from the database, so each extra query costs a few hundred ms.
function statsQuery(sql, sinceTs, since, today) {
  const tz = TZ;
  return sql`
    WITH r AS (
           SELECT d, dim, a, b, c, n, v FROM site_daily WHERE d >= ${since} AND d < ${today}
           UNION ALL
           SELECT * FROM (${rollupRows(sql, vnMidnight(today), new Date(vnMidnight(today).getTime() + 86400000))}) live),
         lic AS (SELECT * FROM trame_licenses WHERE paddle_transaction_id IS NOT NULL AND plan_key <> 'trial')
    SELECT json_build_object(
      'totals', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT a AS type, SUM(n)::int AS n, SUM(v)::int AS v FROM r WHERE dim = 'type' GROUP BY a) t),
      'daily', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT to_char(d, 'YYYY-MM-DD') AS d, a AS type, n, v FROM r WHERE dim = 'type') t),
      'countries', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC, t.n DESC), '[]') FROM (
          SELECT a AS country, SUM(n)::int AS n, SUM(v)::int AS v FROM r WHERE dim = 'country'
          GROUP BY a ORDER BY v DESC, n DESC LIMIT 15) t),
      'cities', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT a AS country, b AS region, c AS city, SUM(v)::int AS v FROM r WHERE dim = 'city'
          GROUP BY a, b, c ORDER BY v DESC LIMIT 12) t),
      'pages', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT a AS path, SUM(n)::int AS n, SUM(v)::int AS v FROM r WHERE dim = 'page'
          GROUP BY a ORDER BY n DESC LIMIT 10) t),
      'referrers', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT a AS host, SUM(v)::int AS v FROM r WHERE dim = 'referrer'
          GROUP BY a ORDER BY v DESC LIMIT 8) t),
      'devices', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT a AS device, SUM(v)::int AS v FROM r WHERE dim = 'device' GROUP BY a) t),
      'downloads', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT a AS path, b AS label, SUM(n)::int AS n, SUM(v)::int AS v FROM r WHERE dim = 'download'
          GROUP BY a, b ORDER BY n DESC LIMIT 8) t),
      'checkouts', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT a AS type, b AS label, SUM(n)::int AS n FROM r WHERE dim = 'checkout' GROUP BY a, b) t),
      'first', (SELECT MIN(at) FROM site_events),
      'purchases', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT to_char(created_at AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS d, plan_key, price_id, COUNT(*)::int AS n
          FROM lic WHERE created_at >= ${sinceTs} GROUP BY 1, 2, 3) t),
      'recent', (SELECT COALESCE(json_agg(t ORDER BY t.created_at DESC), '[]') FROM (
          SELECT created_at, plan_key, price_id, customer_email, status, subscription_status
          FROM lic ORDER BY created_at DESC LIMIT 10) t),
      'trials', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT to_char(created_at AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS d, COUNT(*)::int AS n
          FROM trame_trials WHERE created_at >= ${sinceTs} GROUP BY 1) t)
    ) AS data`;
}

// Nova Nesting panel: trials, license activations, where they happened, who still uses it.
// Separate statement so the website figures still load if the nest_* tables have a problem.
export const NEST_PLAN_PRICE = { monthly: 9.9, yearly: 63.9, yearly_pro: 95.9 };
function nestQuery(sql, sinceTs) {
  const tz = TZ;
  return sql`
    WITH dv AS (
           SELECT d.*, l.plan_key, t.created_at AS trial_at
           FROM nest_license_devices d
           JOIN nest_licenses l ON l.key_hash = d.key_hash
           LEFT JOIN nest_trials t ON t.key_hash = d.key_hash AND t.device_hash = d.device_hash),
         ev AS (
           SELECT 'trial' AS kind, trial_at AS at, device_hash, country, region, city FROM dv WHERE trial_at >= ${sinceTs}
           UNION ALL
           SELECT 'paid', activated_at, device_hash, country, region, city FROM dv WHERE plan_key <> 'trial' AND activated_at >= ${sinceTs})
    SELECT json_build_object(
      'daily', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT to_char(at AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS d, kind, COUNT(*)::int AS n FROM ev GROUP BY 1, 2) t),
      'countries', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT country, COUNT(*)::int AS n, COUNT(*) FILTER (WHERE kind = 'trial')::int AS trial,
                 COUNT(*) FILTER (WHERE kind = 'paid')::int AS paid
          FROM ev GROUP BY country ORDER BY n DESC LIMIT 15) t),
      'cities', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT country, region, city, COUNT(*)::int AS n, COUNT(*) FILTER (WHERE kind = 'trial')::int AS trial,
                 COUNT(*) FILTER (WHERE kind = 'paid')::int AS paid
          FROM ev WHERE city <> '' GROUP BY 1, 2, 3 ORDER BY n DESC LIMIT 12) t),
      'active', (SELECT json_build_object(
          'trial', COUNT(DISTINCT device_hash) FILTER (WHERE plan_key = 'trial'),
          'paid', COUNT(DISTINCT device_hash) FILTER (WHERE plan_key <> 'trial'))
          FROM dv WHERE deactivated_at IS NULL AND last_seen_at >= NOW() - INTERVAL '7 days'),
      'converted', (SELECT COUNT(*)::int FROM nest_trials t WHERE t.created_at >= ${sinceTs}
          AND EXISTS (SELECT 1 FROM dv WHERE dv.device_hash = t.device_hash AND dv.plan_key <> 'trial')),
      'purchases', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT plan_key, COUNT(*)::int AS n FROM nest_licenses
          WHERE paddle_transaction_id IS NOT NULL AND plan_key <> 'trial' AND created_at >= ${sinceTs} GROUP BY 1) t),
      'recent', (SELECT COALESCE(json_agg(t ORDER BY t.at DESC), '[]') FROM (
          SELECT COALESCE(trial_at, activated_at) AS at, plan_key, device_name, country, region, city,
                 last_seen_at, deactivated_at
          FROM dv ORDER BY 1 DESC LIMIT 15) t)
    ) AS data`;
}

async function computeNest(sinceTs, keys) {
  await withTimeout(nestDb(), 15000, "Preparing the nest_* tables");
  const rows = await timed(statsDb(), 20000, "The Nova Nesting query", (tx) => nestQuery(tx, sinceTs));
  const { daily, countries, cities, active, converted, purchases, recent } = rows[0].data;
  const pick = (d, kind) => (daily.find((r) => r.d === d && r.kind === kind) || {}).n || 0;
  const series = keys.map((d) => ({ d, trials: pick(d, "trial"), activations: pick(d, "paid") }));
  const byPlan = Object.keys(NEST_PLAN_PRICE).map((plan) => ({ plan, n: (purchases.find((r) => r.plan_key === plan) || {}).n || 0 }));
  const trials = series.reduce((s, r) => s + r.trials, 0);
  return {
    totals: {
      trials,
      activations: series.reduce((s, r) => s + r.activations, 0),
      converted,
      activeTrial: Number(active?.trial) || 0,
      activePaid: Number(active?.paid) || 0,
      purchases: byPlan.reduce((s, r) => s + r.n, 0),
      revenue: byPlan.reduce((s, r) => s + r.n * NEST_PLAN_PRICE[r.plan], 0)
    },
    series,
    byPlan,
    countries,
    cities,
    recent
  };
}

// Recent results per range, so switching 7 / 30 / 90 days or reloading is instant for a short while.
const CACHE_MS = 60 * 1000;
const cache = new Map();

export async function loadStats(days, { fresh = false } = {}) {
  const hit = cache.get(days);
  if (!fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  const value = await computeStats(days);
  cache.set(days, { at: Date.now(), value });
  return value;
}

async function computeStats(days) {
  const sql = statsDb();
  const keys = dayKeys(days);
  const since = keys[0];
  // Midnight Vietnam time (UTC+7, no daylight saving) at the start of the range.
  const sinceTs = vnMidnight(since);

  // Runs alongside the website query; an error here only hides the Nova Nesting section.
  const subsPromise = subscriberCount();
  const nestPromise = computeNest(sinceTs, keys).catch((e) => ({ error: String((e && e.message) || e) }));

  const today = keys[keys.length - 1];
  const loadWebsite = async () => {
    await withTimeout(ensureRollup(sql), 15000, "Preparing the site_daily table");
    await fillRollup(sql, keys);
    return timed(sql, 20000, "The statistics query", (tx) => statsQuery(tx, sinceTs, since, today));
  };
  let rows;
  try {
    rows = await loadWebsite();
  } catch (e) {
    // site_events does not exist until the first visit is recorded: create it, then retry once.
    if (e && e.code === "42P01") {
      await withTimeout(ensureSiteEvents(), 15000, "Preparing the site_events table");
      rows = await loadWebsite();
    } else {
      throw e;
    }
  }
  const data = rows[0].data;
  const { totals, daily, countries, cities, pages, referrers, devices, downloads, checkouts, purchases, recent, trials } = data;
  const first = [{ at: data.first }];

  const total = (type, field) => (totals.find((r) => r.type === type) || {})[field] || 0;
  const series = keys.map((d) => {
    const pick = (type, field) => (daily.find((r) => r.d === d && r.type === type) || {})[field] || 0;
    const live = purchases.filter((r) => r.d === d && LIVE_PRICES.includes(r.price_id));
    return {
      d,
      visitors: pick("pageview", "v"),
      pageviews: pick("pageview", "n"),
      downloads: pick("download", "n"),
      purchases: live.reduce((s, r) => s + r.n, 0),
      trials: (trials.find((r) => r.d === d) || {}).n || 0
    };
  });

  const livePurchases = purchases.filter((r) => LIVE_PRICES.includes(r.price_id));
  const byPlan = Object.keys(PLAN_PRICE).map((plan) => ({
    plan,
    n: livePurchases.filter((r) => r.plan_key === plan).reduce((s, r) => s + r.n, 0)
  }));

  return {
    computedAt: new Date().toISOString(),
    days,
    since,
    firstEventAt: first[0]?.at || null,
    totals: {
      visitors: total("pageview", "v"),
      pageviews: total("pageview", "n"),
      downloads: total("download", "n"),
      downloaders: total("download", "v"),
      checkoutOpen: total("checkout_open", "n"),
      checkoutDone: total("checkout_done", "n"),
      purchases: byPlan.reduce((s, r) => s + r.n, 0),
      revenue: byPlan.reduce((s, r) => s + r.n * PLAN_PRICE[r.plan], 0),
      sandboxPurchases: purchases.filter((r) => !LIVE_PRICES.includes(r.price_id)).reduce((s, r) => s + r.n, 0),
      trials: series.reduce((s, r) => s + r.trials, 0)
    },
    series,
    byPlan,
    nest: await nestPromise,
    subscribers: await subsPromise,
    countries,
    cities,
    pages,
    referrers,
    devices,
    downloads,
    checkouts,
    recent: recent.map((r) => ({
      at: r.created_at,
      plan: r.plan_key,
      sandbox: !LIVE_PRICES.includes(r.price_id),
      email: maskEmail(r.customer_email),
      status: r.status === "revoked" ? "revoked" : (r.subscription_status || "active")
    }))
  };
}
