import { unsubscribe } from "../../lib/subscribers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

// One-click unsubscribe link for every email: /unsubscribe?t=<token>
export default async function Unsubscribe({ searchParams }) {
  const sp = (await searchParams) || {};
  const token = String(sp.t || "").slice(0, 64);
  let done = false;
  try { done = token ? await unsubscribe(token) : false; } catch { done = false; }
  return <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 560, margin: "80px auto", padding: "0 20px", lineHeight: 1.6 }}>
    <h1>{done ? "You are unsubscribed" : "Unsubscribe"}</h1>
    <p>{done ? "You will not receive more emails from Nova Nesting. Bạn đã hủy đăng ký và sẽ không nhận email nữa." : "This link is not valid or was already used. If you still get emails, write to support@ainovanesting.pro."}</p>
    <p><a href="https://www.ainovanesting.pro/">ainovanesting.pro</a></p>
  </main>;
}
