import NavLinks from "../../nav-links";

// Placeholder for tools that are not released yet: only the site header and one big "Coming soon".
export default function ComingSoon() {
  return (
    <main className="tool-page" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="nav-wrap">
        <nav className="nav shell">
          <a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100} /></a>
          <NavLinks />
        </nav>
      </header>
      <section style={{ flex: 1, display: "grid", placeItems: "center", padding: "40px 16px 90px" }}>
        <h1 style={{ margin: 0, textAlign: "center", fontSize: "clamp(56px,11vw,190px)", lineHeight: 0.95, letterSpacing: "-0.045em", fontWeight: 800, color: "#f2f2ef" }}>
          Coming <em style={{ fontFamily: "Georgia, serif", fontWeight: 400, letterSpacing: "-0.03em" }}>soon</em>
        </h1>
      </section>
    </main>
  );
}
