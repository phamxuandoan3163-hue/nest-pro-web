import NavLinks from "../nav-links";
import Link from "next/link";

export const metadata = {
  title: "Support: License, Activation & Download Help",
  description: "Get help with Nova Nesting and NOVA Trame orders, license emails, activation and setup. Email support@ainovanesting.pro.",
  alternates: { canonical: "/support" }
};

const helpItems = [
  { n: "01", title: "License email has not arrived", text: "Check the email address used at checkout, including spam, junk and promotions folders. Confirm that your payment provider shows the transaction as completed before troubleshooting delivery." },
  { n: "02", title: "Activation does not work", text: "Keep the exact error message, the plugin version, your Adobe Illustrator or Photoshop version and Windows/macOS version ready. Do not post your full license key in a public forum." },
  { n: "03", title: "Payment failed or looks duplicated", text: "Check the payment provider's receipt or transaction status first. For a pending authorization, allow the provider to update its status before starting another purchase." },
  { n: "04", title: "How do I cancel my NOVA Trame subscription?", text: "NOVA Trame Monthly renews every month and Yearly / Yearly Pro renew every year until you cancel. Use the subscription link in your Paddle receipt email, or email support@ainovanesting.pro from your checkout address. You keep access until the end of the period already paid. Nova Nesting licenses are one-time payments and never renew." },
  { n: "05", title: "Does the free trial require a card?", text: "No. Both Nova Nesting and NOVA Trame have a 7-day free trial that you start from inside the panel, once per computer. No card, no payment and no email are needed." }
];

export default function SupportPage() {
  return <main className="utility-page support-page">
    <header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100}/></a><NavLinks/><a href="/tools/nest-pro" className="nav-buy">Product details <span aria-hidden="true">↗</span></a></nav></header>
    <div className="shell utility-shell">
      <div className="utility-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Support</span></div>
      <header className="utility-hero"><p className="eyebrow">NOVA NESTING CUSTOMER HELP</p><h1>Let’s get your<br/><em>workflow moving.</em></h1><p>Use the steps below to resolve common purchase, delivery and activation issues.</p></header>
      <div className="support-grid">{helpItems.map(item => <article className="support-card" key={item.n}><span>{item.n}</span><h2>{item.title}</h2><p>{item.text}</p></article>)}</div>
      <section className="support-contact"><div><p className="eyebrow">WHEN YOU CONTACT SUPPORT</p><h2>Include the details that help us investigate.</h2></div><ul><li>Order reference and purchase date</li><li>Product and license period</li><li>Illustrator or Photoshop version and operating system</li><li>Exact error text and a screenshot, with sensitive details hidden</li></ul><p>Email <a className="support-email" href="mailto:support@ainovanesting.pro">support@ainovanesting.pro</a> for help. For an existing purchase, reply to the order or license email so the request stays connected to your receipt. If no license email arrived, include your order reference and purchase date. This website page does not verify orders or issue replacement keys by itself.</p></section>
      <div className="support-actions"><Link className="button dark" href="/tools/nest-pro">Nova Nesting product guide <span aria-hidden="true">→</span></Link><Link className="button outline" href="/policies#refunds">Refund and payment policy</Link></div>
    </div>
    <footer className="footer shell"><a href="/">Nova Nesting</a><nav className="footer-legal" aria-label="Footer"><a href="/tools/nest-pro">Nova Nesting</a><a href="/trame-preview">NOVA Trame</a><a href="/guides">Guides</a><a href="/faq">FAQ</a><a href="/changelog">Changelog</a><a href="/about">About</a><a href="/policies#terms">Terms</a><a href="/policies#refunds">Refunds</a><a href="/policies#license">License</a><a href="/policies#privacy">Privacy</a><a href="/support">Support</a></nav><span>© 2026 Nova Nesting</span></footer>
  </main>;
}
