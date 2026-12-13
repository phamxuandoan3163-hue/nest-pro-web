import { randomBytes } from "node:crypto";
import { db } from "./db";

// Email sign-ups from the website (trial users who ask for tips and updates).
// Stored in the same Postgres as licenses. Each row has its own unsubscribe token;
// an unsubscribed address is kept with unsubscribed_at set so it is never mailed again.

let ready = null;
export function ensureSubscribers() {
  if (!ready) {
    const sql = db();
    ready = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS subscribers (
          email TEXT PRIMARY KEY,
          product TEXT NOT NULL DEFAULT '',
          lang TEXT NOT NULL DEFAULT 'en',
          source_path TEXT NOT NULL DEFAULT '',
          consent_text TEXT NOT NULL DEFAULT '',
          token TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          unsubscribed_at TIMESTAMPTZ
        )`;
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
export function cleanEmail(v) {
  const e = String(v || "").trim().toLowerCase();
  return e.length <= 254 && EMAIL.test(e) ? e : "";
}

export async function addSubscriber({ email, product, lang, path, consent }) {
  await ensureSubscribers();
  const sql = db();
  const token = randomBytes(18).toString("base64url");
  // A returning address re-subscribes (unsubscribed_at cleared) and keeps its token.
  await sql`
    INSERT INTO subscribers (email, product, lang, source_path, consent_text, token)
    VALUES (${email}, ${product}, ${lang}, ${path}, ${consent}, ${token})
    ON CONFLICT (email) DO UPDATE SET
      product = EXCLUDED.product, lang = EXCLUDED.lang, source_path = EXCLUDED.source_path,
      consent_text = EXCLUDED.consent_text, unsubscribed_at = NULL`;
}

export async function unsubscribe(token) {
  await ensureSubscribers();
  const sql = db();
  const rows = await sql`UPDATE subscribers SET unsubscribed_at = NOW() WHERE token = ${token} AND unsubscribed_at IS NULL RETURNING email`;
  return rows.length > 0;
}

export async function subscriberCount() {
  try {
    await ensureSubscribers();
    const sql = db();
    const rows = await sql`SELECT COUNT(*)::int AS n FROM subscribers WHERE unsubscribed_at IS NULL`;
    return rows[0].n;
  } catch { return null; }
}

export async function activeSubscribers() {
  await ensureSubscribers();
  const sql = db();
  return sql`SELECT email, product, lang, source_path, created_at, token FROM subscribers WHERE unsubscribed_at IS NULL ORDER BY created_at DESC`;
}
