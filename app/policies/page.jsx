import NavLinks from "../nav-links";
import Link from "next/link";

export const metadata = {
  title: "Terms, License, Refund & Privacy Policy",
  description: "Read the Nova Nesting terms of use, license periods and renewal, refund policy and privacy overview for Nova Nesting and NOVA Trame.",
  alternates: { canonical: "/policies" }
};

const sections = [
  { id: "terms", eyebrow: "01 / TERMS", title: "Terms of use", paragraphs: [
    "By downloading, installing, purchasing or using a Nova Nesting product, you agree to follow the applicable product terms and the license scope shown during checkout or in your purchase confirmation.",
    "A license grants permission to use the specific product for the period and activation scope stated at purchase. Unless a product listing says otherwise, do not resell, publish, sublicense, share activation credentials or redistribute the software or its protected assets.",
    "You remain responsible for reviewing files produced by the software before sending them to print, cutting or manufacturing. Inspect geometry, scale, orientation, spacing, colors and output format. Automation can reduce repetitive work, but it does not replace production checks.",
    "Do not use the website or software to violate another person's rights, interfere with services, bypass license controls or gain unauthorized access. Nothing in these terms limits rights that cannot legally be waived under applicable law."
  ]},
  { id: "license", eyebrow: "02 / LICENSES", title: "License period, renewals and cancellation", paragraphs: [
    "The license period, included product, activation instructions and any usage limits are the ones stated on the official checkout screen and in the purchase confirmation. Keep your receipt and license email for reference.",
    ["Subscriptions (NOVA Trame)", "NOVA Trame plans are subscriptions that renew automatically at the end of each billing period (monthly or yearly) at the then-current price plus applicable taxes, until you cancel. You can cancel at any time from the link in your Paddle receipt email, or by contacting support@ainovanesting.pro. Cancelling stops future renewals; your license stays active until the end of the period you already paid for."],
    // TODO [owner to confirm]: add "We will email a reminder before a yearly renewal is charged." only if Paddle renewal reminder emails are enabled.
    ["One-time licenses (Nova Nesting)", "Nova Nesting plans are one-time payments for the stated access period. They never auto-renew and no further charge is made when the period ends."],
    ["Taxes", "Prices in USD, excluding VAT and local taxes. Taxes are calculated at checkout based on your country and shown before you pay."],
    "License transfers, device changes, resets and re-activation may depend on the product's published activation rules. Contact support before sharing credentials or attempting to transfer a license."
  ]},
  { id: "refunds", eyebrow: "03 / REFUNDS", title: "Refunds and payment issues", paragraphs: [
    "If you believe you were charged twice, did not receive the product after a confirmed payment, cannot activate a supported configuration after reasonable troubleshooting, or received something materially different from the product description, contact support using the reply address or support channel shown in your purchase confirmation.",
    "Include your order reference, product name, purchase date and a short description of the issue. Never send a password, full payment-card number or other payment authentication secrets. We may ask for non-sensitive diagnostic details to investigate activation or delivery problems.",
    "Refund requests are reviewed against the purchase details, delivery and activation status, the published checkout terms and applicable law. Where a refund is approved, the payment provider may need additional time to return funds to the original payment method.",
    "This policy does not remove any mandatory refund, withdrawal or consumer rights that apply to your purchase. If your local law provides stronger rights, those rights take precedence."
  ]},
  { id: "privacy", eyebrow: "04 / PRIVACY", title: "Privacy overview", paragraphs: [
    "Purchase and support workflows may require information such as your email address, order reference, product/license status and messages you send to support. This information should be used only for purposes such as delivering a purchase, managing a license, preventing fraud, maintaining the service and responding to support requests.",
    "Payments should be handled by the payment provider used at checkout. Do not send payment-card details, account passwords or license secrets through public channels.",
    "Nova Nesting and NOVA Trame payments are processed by Paddle, which emails your license key to you after purchase.",
    "If you sign up with the optional email form on a product page, we store your email address, the product and the page you signed up on, and use them only to send setup tips and update notes for that product. Every email has an unsubscribe link, and you can also ask support to delete your address. We do not sell or share the list.",
    "For any privacy question, contact support@ainovanesting.pro. Applicable privacy rights depend on the law that governs your purchase and location."
  ]}
];

export default function PoliciesPage() {
  return <main className="utility-page policy-page">
    <header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100}/></a><NavLinks/><a href="/support" className="nav-buy">Support <span aria-hidden="true">↗</span></a></nav></header>
    <div className="shell utility-shell">
      <div className="utility-breadcrumb"><Link href="/">Home</Link><span>/</span><span>Policies</span></div>
      <header className="utility-hero"><p className="eyebrow">POLICIES & CUSTOMER INFORMATION</p><h1>Clear terms.<br/><em>Fair expectations.</em></h1><p>Review the baseline policies for using Nova Nesting, managing a license and resolving a purchase issue.</p><p className="policy-updated">Last updated: December 16, 2026</p></header>
      <nav className="policy-jump" aria-label="Policy sections"><a href="#terms">Terms of use</a><a href="#license">License & renewal</a><a href="#refunds">Refunds</a><a href="#privacy">Privacy</a></nav>
      <div className="policy-content">
        {sections.map((section) => <section id={section.id} key={section.id} className="policy-section"><p className="eyebrow">{section.eyebrow}</p><h2>{section.title}</h2>{section.paragraphs.map((paragraph, i) => Array.isArray(paragraph) ? <div key={i}><h3 className="policy-subhead">{paragraph[0]}</h3><p>{paragraph[1]}</p></div> : <p key={i}>{paragraph}</p>)}</section>)}
      </div>
      <aside className="policy-note"><strong>Need help with an order?</strong><p>Use the support instructions in your purchase confirmation and include the order reference. Do not post license keys or payment details publicly.</p><Link className="button dark" href="/support">Visit support <span aria-hidden="true">→</span></Link></aside>
    </div>
    <footer className="footer shell"><a href="/">Nova Nesting</a><nav className="footer-legal" aria-label="Footer"><a href="/tools/nest-pro">Nova Nesting</a><a href="/trame-preview">NOVA Trame</a><a href="/guides">Guides</a><a href="/faq">FAQ</a><a href="/changelog">Changelog</a><a href="/about">About</a><a href="/policies#terms">Terms</a><a href="/policies#refunds">Refunds</a><a href="/policies#license">License</a><a href="/policies#privacy">Privacy</a><a href="/support">Support</a></nav><span>© 2026 Nova Nesting</span></footer>
  </main>;
}
