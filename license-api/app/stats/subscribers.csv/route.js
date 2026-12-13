import { activeSubscribers } from "../../../lib/subscribers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// CSV export of active email sign-ups for an email tool (Brevo, Resend...). Protected by the
// same password as /stats (see proxy.js). Each row carries its unsubscribe link.
const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';

export async function GET() {
  const rows = await activeSubscribers();
  const lines = [["email", "product", "lang", "signed_up", "source_path", "unsubscribe_url"].join(",")]
    .concat(rows.map((r) => [r.email, r.product, r.lang, new Date(r.created_at).toISOString(), r.source_path,
      "https://api.ainovanesting.pro/unsubscribe?t=" + r.token].map(esc).join(",")));
  return new Response(lines.join("\n") + "\n", { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="subscribers.csv"',
    "Cache-Control": "no-store"
  } });
}
