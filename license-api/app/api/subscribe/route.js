import { addSubscriber, cleanEmail } from "../../../lib/subscribers";
import { options } from "../../../lib/trame-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Email sign-up from the website form. The form posts a text/plain JSON body (no preflight).
// Only the website's own pages are accepted; a filled honeypot field is silently ignored.
const SITE_ORIGINS = ["https://ainovanesting.pro", "https://www.ainovanesting.pro"];
const PRODUCTS = ["trame", "nest"];

export async function POST(request) {
  const origin = request.headers.get("origin") || "";
  if (!SITE_ORIGINS.includes(origin)) return new Response(null, { status: 403 });
  const headers = { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Cache-Control": "no-store" };

  const text = await request.text().catch(() => "");
  let body = null;
  try { body = JSON.parse(text.slice(0, 2000)); } catch { /* invalid */ }
  if (!body) return Response.json({ ok: false, error: "invalid" }, { status: 400, headers });
  if (body.website) return Response.json({ ok: true }, { headers });

  const email = cleanEmail(body.email);
  if (!email) return Response.json({ ok: false, error: "email" }, { status: 400, headers });
  if (body.consent !== true) return Response.json({ ok: false, error: "consent" }, { status: 400, headers });

  try {
    await addSubscriber({
      email,
      product: PRODUCTS.includes(body.product) ? body.product : "",
      lang: body.lang === "vi" ? "vi" : "en",
      path: String(body.path || "").slice(0, 200),
      consent: String(body.consentText || "").slice(0, 300)
    });
  } catch (e) {
    console.error("subscribe: " + (e && e.message));
    return Response.json({ ok: false, error: "server" }, { status: 500, headers });
  }
  return Response.json({ ok: true }, { headers });
}

export function OPTIONS(request) { return options(request); }
