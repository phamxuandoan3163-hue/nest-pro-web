import { db } from "./db";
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
function withTimeout(promise, ms, what) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(what + " took longer than " + ms / 1000 + "s")), ms); })
  ]).finally(() => clearTimeout(timer));
}

// Every section of the dashboard in ONE statement (one round trip to the database).
// The API runs far from the database, so each extra query costs a few hundred ms.
function statsQuery(sql, sinceTs) {
  const tz = TZ;
  return sql`
    WITH s AS (SELECT * FROM site_events WHERE at >= ${sinceTs}),
         pv AS (SELECT * FROM s WHERE type = 'pageview'),
         lic AS (SELECT * FROM trame_licenses WHERE paddle_transaction_id IS NOT NULL AND plan_key <> 'trial')
    SELECT json_build_object(
      'totals', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT type, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v FROM s GROUP BY type) t),
      'daily', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT to_char(at AT TIME ZONE ${tz}, 'YYYY-MM-DD') AS d, type, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v
          FROM s GROUP BY 1, 2) t),
      'countries', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC, t.n DESC), '[]') FROM (
          SELECT country, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v FROM pv
          GROUP BY country ORDER BY v DESC, n DESC LIMIT 15) t),
      'cities', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT country, region, city, COUNT(DISTINCT visitor)::int AS v FROM pv WHERE city <> ''
          GROUP BY 1, 2, 3 ORDER BY v DESC LIMIT 12) t),
      'pages', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT path, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v FROM pv
          GROUP BY path ORDER BY n DESC LIMIT 10) t),
      'referrers', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT referrer_host AS host, COUNT(DISTINCT visitor)::int AS v FROM pv WHERE referrer_host <> ''
          GROUP BY 1 ORDER BY v DESC LIMIT 8) t),
      'devices', (SELECT COALESCE(json_agg(t ORDER BY t.v DESC), '[]') FROM (
          SELECT device, COUNT(DISTINCT visitor)::int AS v FROM pv GROUP BY device) t),
      'downloads', (SELECT COALESCE(json_agg(t ORDER BY t.n DESC), '[]') FROM (
          SELECT path, label, COUNT(*)::int AS n, COUNT(DISTINCT visitor)::int AS v FROM s WHERE type = 'download'
          GROUP BY 1, 2 ORDER BY n DESC LIMIT 8) t),
      'checkouts', (SELECT COALESCE(json_agg(t), '[]') FROM (
          SELECT type, label, COUNT(*)::int AS n FROM s WHERE type IN ('checkout_open', 'checkout_done') GROUP BY 1, 2) t),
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
  const sql = await withTimeout(nestDb(), 15000, "Preparing the nest_* tables");
  const rows = await withTimeout(nestQuery(sql, sinceTs), 20000, "The Nova Nesting query");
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
  const sql = db();
  const keys = dayKeys(days);
  const since = keys[0];
  // Midnight Vietnam time (UTC+7, no daylight saving) at the start of the range.
  const sinceTs = new Date(since + "T00:00:00+07:00");

  // Runs alongside the website query; an error here only hides the Nova Nesting section.
  const subsPromise = subscriberCount();
  const nestPromise = computeNest(sinceTs, keys).catch((e) => ({ error: String((e && e.message) || e) }));

  let rows;
  try {
    rows = await withTimeout(statsQuery(sql, sinceTs), 20000, "The statistics query");
  } catch (e) {
    // site_events does not exist until the first visit is recorded: create it, then retry once.
    if (e && e.code === "42P01") {
      await withTimeout(ensureSiteEvents(), 15000, "Preparing the site_events table");
      rows = await withTimeout(statsQuery(sql, sinceTs), 20000, "The statistics query");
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
