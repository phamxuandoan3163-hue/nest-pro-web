"use client";
import { useState } from "react";
import { track } from "./site-tracker";

// Optional email sign-up next to the free trial. The trial download never depends on it.
// Stored by the license API (api.ainovanesting.pro/api/subscribe); every email it sends
// must carry the unsubscribe link exported with the list.
const ENDPOINT = "https://api.ainovanesting.pro/api/subscribe";
const TEXT = {
  en: {
    title: "Get setup tips and update notes (optional — the free trial needs no email)",
    lead: { trame: "One email to help you get the most from the 7-day trial, then a note when a new version ships.", nest: "One email to help you run your first markers during the 7-day trial, then a note when a new version ships." },
    label: "Email address", button: "Send me tips",
    consent: (p) => `I agree to receive emails about ${p}. I can unsubscribe at any time.`,
    privacy: "Privacy", ok: "Thanks. Check your inbox soon.", errEmail: "Please enter a valid email address.", errConsent: "Please tick the box to agree.", errServer: "Something went wrong. Please try again later."
  },
  vi: {
    title: "Nhận mẹo cài đặt và tin cập nhật (không bắt buộc — dùng thử không cần email)",
    lead: { trame: "Một email giúp bạn tận dụng 7 ngày dùng thử, sau đó là tin báo khi có phiên bản mới.", nest: "Một email giúp bạn chạy sơ đồ đầu tiên trong 7 ngày dùng thử, sau đó là tin báo khi có phiên bản mới." },
    label: "Địa chỉ email", button: "Gửi cho tôi",
    consent: (p) => `Tôi đồng ý nhận email về ${p}. Có thể hủy đăng ký bất cứ lúc nào.`,
    privacy: "Quyền riêng tư", ok: "Cảm ơn bạn. Hãy kiểm tra hộp thư nhé.", errEmail: "Vui lòng nhập email hợp lệ.", errConsent: "Vui lòng đánh dấu ô đồng ý.", errServer: "Có lỗi xảy ra, vui lòng thử lại sau."
  }
};

export default function SignupForm({ product = "trame", lang = "en" }) {
  const t = TEXT[lang] || TEXT.en;
  const name = product === "nest" ? "Nova Nesting" : "NOVA Trame";
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState({ kind: "idle", msg: "" });
  const id = "signup-" + product + "-" + lang;

  async function submit(e) {
    e.preventDefault();
    const hp = e.currentTarget.elements.website.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setState({ kind: "err", msg: t.errEmail });
    if (!agree) return setState({ kind: "err", msg: t.errConsent });
    setState({ kind: "busy", msg: "" });
    try {
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ email: email.trim(), consent: true, consentText: t.consent(name), product, lang, path: window.location.pathname, website: hp }) });
      if (!r.ok) throw new Error(String(r.status));
      track("signup", product);
      setState({ kind: "ok", msg: t.ok });
    } catch { setState({ kind: "err", msg: t.errServer }); }
  }

  return <section className="signup shell" aria-labelledby={id + "-title"}>
    <div className="signup-copy"><h2 id={id + "-title"}>{t.title}</h2><p>{t.lead[product] || t.lead.trame}</p></div>
    {state.kind === "ok" ? <p className="signup-ok" role="status">{state.msg}</p> :
    <form className="signup-form" onSubmit={submit} noValidate>
      <label htmlFor={id + "-email"} className="sr-only">{t.label}</label>
      <div className="signup-row">
        <input id={id + "-email"} type="email" autoComplete="email" inputMode="email" placeholder={t.label} value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <button type="submit" disabled={state.kind === "busy"}>{t.button}</button>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true"/>
      <label className="signup-consent"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)}/> <span>{t.consent(name)} <a href="/policies#privacy">{t.privacy}</a></span></label>
      {state.kind === "err" && <p className="signup-err" role="alert">{state.msg}</p>}
    </form>}
    <style>{`
      .signup{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center;margin:40px auto;padding:28px;border:1px solid rgba(143,212,168,.35);border-radius:20px;background:#121617}
      .signup h2{margin:0 0 8px;font-size:1.5rem;letter-spacing:-.02em}
      .signup p{margin:0;color:#a2a7a7;line-height:1.6;font-size:15px}
      .signup-row{display:flex;gap:8px;flex-wrap:wrap}
      .signup-row input{flex:1 1 220px;min-height:46px;border-radius:999px;border:1px solid #4b5254;background:transparent;color:inherit;padding:0 18px;font:inherit;font-size:16px}
      .signup-row button{min-height:46px;border-radius:999px;border:0;background:#eef0ed;color:#111;padding:0 22px;font:inherit;font-weight:700;cursor:pointer}
      .signup-row button:disabled{opacity:.6}
      .signup-consent{display:flex;gap:10px;align-items:flex-start;margin-top:12px;font-size:13px;color:#a2a7a7;line-height:1.5}
      .signup-consent input{width:18px;height:18px;margin-top:1px;flex:none}
      .signup-consent a{text-decoration:underline}
      .signup-err{color:#ffb4a8!important;margin-top:8px!important;font-size:14px!important}
      .signup-ok{color:#b9ecd0!important;font-weight:600}
      @media(max-width:800px){.signup{grid-template-columns:1fr;gap:16px;padding:22px}}
    `}</style>
  </section>;
}
