import NavLinks from "./nav-links";
import JsonLd from "./json-ld";

const SITE = "https://www.ainovanesting.pro";

// Shared shell for plain information pages (FAQ, changelog, about, style list): header, breadcrumb, text, footer.
export function pageMetadata({ title, description, path }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images: [{ url: "/media/og-home.png", width: 1200, height: 630, alt: "Nova Nesting" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/media/og-home.png"] }
  };
}

export default function ContentPage({ path, crumb, eyebrow, title, intro, children, schema }) {
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: crumb, item: SITE + path }
  ] };
  return (
    <main className="article-page">
      <JsonLd data={crumbs} />
      {schema && <JsonLd data={schema} />}
      <header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100} /></a><NavLinks /></nav></header>
      <div className="shell article-breadcrumb"><a href="/">Home</a><span>/</span><span>{crumb}</span></div>
      <article className="article-body shell">
        {eyebrow && <span className="status-label"><i /> {eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p className="article-intro">{intro}</p>}
        {children}
      </article>
      <footer className="footer shell"><a href="/">Nova Nesting</a><nav className="footer-legal" aria-label="Footer"><a href="/tools/nest-pro">Nova Nesting</a><a href="/trame-preview">NOVA Trame</a><a href="/guides">Guides</a><a href="/faq">FAQ</a><a href="/changelog">Changelog</a><a href="/about">About</a><a href="/policies#terms">Terms</a><a href="/policies#refunds">Refunds</a><a href="/policies#license">License</a><a href="/policies#privacy">Privacy</a><a href="/support">Support</a></nav><a href="/">All tools</a></footer>
    </main>
  );
}
