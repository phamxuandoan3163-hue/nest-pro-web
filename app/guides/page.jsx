"use client";
import NavLinks from "../nav-links";
import { VIDEO_DEMOS } from "./video-demos";
import { SEO_ARTICLES } from "./seo-articles";
import { ArrowRight, BookOpen, Workflow } from "lucide-react";

const guides = [
  ...SEO_ARTICLES.filter(a => a.product === "nest" && !a.slug.endsWith("-alternatives")).map(a => ({category:"PRACTICAL GUIDE",title:a.title,description:a.description,href:"/guides/"+a.slug,icon:BookOpen})),
  {
    category: "START HERE",
    title: "Getting Started with Nova Nesting in Illustrator",
    description: "Install the panel, activate your license or the free trial, and run your first marker.",
    href: "/tools/nest-pro/articles/getting-started",
    icon: BookOpen
  },
  {
    category: "WORKFLOW",
    title: "Nova Nesting Workflow: Scan, Pair, Nest, Check and Export",
    description: "From scanning each size and pairing sizes to nesting, checking and exporting the marker files with a CSV report.",
    href: "/tools/nest-pro/articles/nesting-workflow",
    icon: Workflow
  }
];

const trameGuides = [
  ...SEO_ARTICLES.filter(a => a.product === "trame" && !a.slug.endsWith("-alternatives")).map(a => ({category:"PRACTICAL GUIDE",title:a.title,description:a.description,href:"/guides/"+a.slug,icon:BookOpen})),
  { category: "INSTALLATION", title: "How to Install NOVA Trame in Photoshop (Windows & Mac)", description: "Install the plugin on Windows or macOS in about five minutes, without Creative Cloud.", href: "/trame-preview/install", icon: BookOpen },
  { category: "USAGE", title: "How to Use NOVA Trame: DTF Halftone Workflow", description: "Choose a shirt color, pick a halftone style, check the preview and export a transparent PNG for your RIP.", href: "/trame-preview/guide", icon: Workflow }
];

const buyingGuides = [
  ...VIDEO_DEMOS.map(a=>({category:"VIDEO DEMO",title:a.name,description:a.description,href:"/guides/"+a.slug,icon:Workflow})),
  { category: "BUYING GUIDE", title: "Illustrator nesting plugin alternatives for apparel", description: "Compare marker making, true-shape nesting and jersey production workflows.", href: "/guides/illustrator-nesting-alternatives", icon: BookOpen },
  { category: "BUYING GUIDE", title: "DTF halftone Photoshop plugin alternatives", description: "Compare halftone tools for black and white shirt printing.", href: "/guides/dtf-halftone-plugin-alternatives", icon: BookOpen }
];

export default function GuidesPage() {
  return (
    <main className="guides-page">
      <header className="nav-wrap">
        <nav className="nav shell">
          <a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100}/></a>
          <NavLinks/>
        </nav>
      </header>

      <section className="guides-hero shell">
        <p className="eyebrow">HELP CENTER / TOOL GUIDES</p>
        <h1>Learn the tool.<br/><em>Use it with confidence.</em></h1>
        <p className="guides-lead">Find practical guides for installing Nova Nesting, scanning your sizes, pairing and nesting markers, and checking the result before you export.</p>
        <div className="guides-hero-actions">
          <a className="button dark" href="/tools/nest-pro/articles/getting-started">Start with the basics <ArrowRight size={15}/></a>
          <a className="button outline" href="#guide-library"><BookOpen size={15}/> Browse all guides</a>
        </div>
        <nav className="guides-new" aria-label="New guides">
          <p className="eyebrow">NEW GUIDES</p>
          <ul>
            <li><a href="/guides/sublimation-jersey-nesting-illustrator">How to nest sublimation jersey patterns in Illustrator</a></li>
            <li><a href="/guides/plan-markers-mixed-size-orders">Planning markers for a mixed-size team order</a></li>
            <li><a href="/guides/dtf-halftone-lpi-by-print-size">Choosing the LPI for DTF halftones by print size</a></li>
            <li><a href="/guides/nova-trame-vs-dtprep">NOVA Trame vs DTPrep: choosing a DTF halftone plugin</a></li>
          </ul>
        </nav>
      </section>

      <section className="guides-start shell">
        <div className="guides-section-head">
          <div><p className="eyebrow">RECOMMENDED ORDER</p><h2>Three steps to get going.</h2></div>
          <p>Start with the setup guide, then follow the workflow in order: scan, pair, nest, check and export.</p>
        </div>
        <div className="guides-steps">
          <article className="guides-step"><span>01 / SET UP</span><h3>Install and scan</h3><p>Install the panel, activate it or start the trial, then scan the pieces of each size.</p></article>
          <article className="guides-step"><span>02 / RUN</span><h3>Pair and nest</h3><p>Enter the quantity for each size, pair the sizes and nest the markers across your fabric width.</p></article>
          <article className="guides-step"><span>03 / REVIEW</span><h3>Check and export</h3><p>Review the markers in Illustrator, read the Check summary, then export the files and the CSV report.</p></article>
        </div>
      </section>

      <section id="guide-library" className="guides-library shell">
        <div className="guides-section-head">
          <div><p className="eyebrow">NOVA NESTING FOR ILLUSTRATOR</p><h2>Marker making and nesting guides.</h2></div>
          <p>Usage instructions live here, separate from product features and the short workflow overview.</p>
        </div>
        <div className="guides-library-grid">
          {guides.map((guide) => {
            const Icon = guide.icon;
            return (
              <a className="guides-card" key={guide.href} href={guide.href}>
                <div className="guides-card-top">
                  <span className="guides-card-tag">{guide.category}</span>
                  <span className="guides-card-icon"><Icon size={17}/></span>
                </div>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <strong>Read guide <ArrowRight size={14}/></strong>
              </a>
            );
          })}
        </div>
        <div className="guides-section-head" style={{marginTop:56}}>
          <div><p className="eyebrow">NOVA TRAME FOR PHOTOSHOP</p><h2>DTF halftone guides.</h2></div>
          <p>Install the NOVA Trame plugin, then follow a complete job from artwork to a RIP-ready file.</p>
        </div>
        <div className="guides-library-grid">
          {trameGuides.map((guide) => {
            const Icon = guide.icon;
            return (
              <a className="guides-card" key={guide.href} href={guide.href}>
                <div className="guides-card-top"><span className="guides-card-tag">{guide.category}</span><span className="guides-card-icon"><Icon size={17}/></span></div>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <strong>Read guide <ArrowRight size={14}/></strong>
              </a>
            );
          })}
        </div>
        <div className="guides-section-head" style={{marginTop:56}}>
          <div><p className="eyebrow">BUYING GUIDES</p><h2>Choosing the right tool.</h2></div>
          <p>Plain comparisons of what each type of tool does, so you can test the right one on your own files.</p>
        </div>
        <div className="guides-library-grid">
          {buyingGuides.map((guide) => {
            const Icon = guide.icon;
            return (
              <a className="guides-card" key={guide.href} href={guide.href}>
                <div className="guides-card-top"><span className="guides-card-tag">{guide.category}</span><span className="guides-card-icon"><Icon size={17}/></span></div>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <strong>Read guide <ArrowRight size={14}/></strong>
              </a>
            );
          })}
        </div>
      </section>

      <section className="guides-footer-cta">
        <div className="shell guides-footer-inner">
          <div><p className="eyebrow">PRODUCT DETAILS</p><h2>Need the feature overview?</h2><p>Visit the product page for capabilities, basic workflow, requirements, and release-specific resources.</p></div>
          <a className="button light" href="/tools/nest-pro">Explore Nova Nesting <ArrowRight size={15}/></a>
        </div>
      </section>

      <footer className="footer shell">
        <a href="/">Nova Nesting</a>
        <nav className="footer-legal" aria-label="Footer">
          <a href="/tools/nest-pro">Nova Nesting</a><a href="/trame-preview">NOVA Trame</a><a href="/guides">Guides</a><a href="/faq">FAQ</a><a href="/changelog">Changelog</a><a href="/about">About</a><a href="/policies#terms">Terms</a><a href="/policies#refunds">Refunds</a><a href="/policies#license">License</a><a href="/policies#privacy">Privacy</a><a href="/support">Support</a>
        </nav>
        <a href="/">All tools</a>
      </footer>
    </main>
  );
}
