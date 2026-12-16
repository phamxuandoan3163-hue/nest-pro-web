"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, BookOpen, Check, ClipboardCheck, FileText, Grid3x3, Layers3, Move, RotateCw, Ruler, ScanLine, Scissors, ShieldCheck, Shirt, Sparkles, Workflow, Zap, Download, Play } from "lucide-react";
import { defaultContent } from "./content";

const STORAGE="nestpro-cms-v1";
const TABS=["tools","features","workflow","resources"];
function renameBrand(value){if(typeof value==="string")return value.replace(/NEST-PRO/g,"NOVA NESTING").replace(/Nest-Pro/g,"Nova Nesting").replace(/Nest Pro/g,"Nova Nesting");if(Array.isArray(value))return value.map(renameBrand);if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,renameBrand(item)]));return value;}
const SLUGS={"Nova Marker Making and Nesting":"nest-pro","Nova Nesting V2.0":"nest-pro","Sticker Layout":"sticker-layout","Production Tools":"production-tools"};

/* ---------------------------------------------------------------------------
   Copy for the home page tabs. Every claim below comes from the product pages,
   the written guides, the license page or the policies: do not add numbers,
   testimonials or guarantees that those pages do not already state.
--------------------------------------------------------------------------- */

// Features tab: Nova Nesting (Adobe Illustrator).
const NESTING_FEATURES=[
  [ScanLine,"SCAN","Scans each size and keeps the design","Select the pieces of a size and scan them. The design is saved in the Nova Nest library, so you can close the pattern file afterwards."],
  [Layers3,"PAIR","Pairs sizes into the fewest markers","Enter the quantity per size and the panel looks for the pairing with the fewest markers and the highest efficiency. You can edit the pairs by hand."],
  [Move,"NEST","Nests across the fabric width","The Sparrow engine nests each marker in parallel and shows its length, its efficiency and the fabric consumption per garment."],
  [ClipboardCheck,"CHECK","Checks before you export","Piece count, gaps and marker scale are checked, and every piece must still carry the design that was scanned. Errors stop the export."],
  [FileText,"EXPORT","Exports marker files and a report","Marker .ai files, with one layer per size, plus a CSV report of the fabric consumption."],
  [BookOpen,"LANGUAGES","English, Vietnamese, Thai and Spanish","Switch the whole panel, the log and the CSV report between four languages."]
];
// Features tab: NOVA Trame (Adobe Photoshop).
const TRAME_FEATURES=[
  [Grid3x3,"STYLES","180 halftone styles","Dot, line, shape, pattern, grunge, vintage and color styles, each with its own icon and a short description."],
  [Ruler,"PRINT SIZE","Frequency set from your print size","The LPI is calculated from the document’s longest side, so the dots suit the size you print. You can still change it by hand."],
  [Shirt,"SHIRTS","Black and white shirts","A separate mode for each. On black shirts a white underbase is added, with an adjustable choke."]
];
// Features tab: what makes the tools safe to rely on.
const TRUST=[
  [ShieldCheck,"You stay in control","The markers open in Illustrator for you to review and edit. Nothing is exported until you choose a folder."],
  [BadgeCheck,"Try it on your own files","Both tools start with a 7-day free trial, so you can judge them on real patterns and artwork."],
  [BookOpen,"Written guides for every step","Setup, scanning, pairing, nesting and export are explained step by step."],
  [FileText,"Prices and terms up front","License periods, computer limits and prices are on one page, with public terms and a refund policy."]
];
// Workflow tab.
const NESTING_STEPS=[
  ["01","Load your pattern and sizes","Select the pieces of each size in Illustrator, scan them and enter the quantity for each size."],
  ["02","Scan and pair the sizes","Nova Nesting reads every pattern piece and its design, then pairs the sizes into the fewest markers."],
  ["03","Nest on the fabric width","Sparrow nests each marker across your fabric width and shows its length and efficiency."],
  ["04","Check and export","Review the markers in Illustrator, check them, then export the .ai files with a CSV report."]
];
const TRAME_STEPS=[
  ["01","Open the artwork","Set the real print size in the document and choose a black or white shirt."],
  ["02","Pick a style","Choose from 180 halftone styles. The frequency is set from your print size."],
  ["03","Check the preview","Adjust the settings and watch the live preview, in full view or at 100% close-up."],
  ["04","Apply and export","Apply the halftone, hide the preview layer and export a transparent PNG for your RIP."]
];
// Resources tab.
const GUIDES=[
  {href:"/tools/nest-pro/articles/getting-started",tag:"START HERE",kind:"GUIDE",title:"Getting Started with Nova Nesting in Illustrator",text:"Install the panel, activate your license or the free trial, and run your first marker."},
  {href:"/tools/nest-pro/articles/nesting-workflow",tag:"WORKFLOW",kind:"GUIDE",title:"Nova Nesting Workflow: Scan, Pair, Nest, Check and Export",text:"From scanning each size and pairing sizes to nesting, checking and exporting the marker files with a CSV report."},
  {href:"/trame-preview/install",tag:"INSTALLATION",kind:"GUIDE",title:"How to install NOVA Trame",text:"Install the plugin on Windows or macOS, without Creative Cloud."},
  {href:"/trame-preview/guide",tag:"USAGE",kind:"GUIDE",title:"How to use NOVA Trame",text:"From artwork to a RIP-ready file: shirt color, styles, preview and export."}
];

function Brand(){return <a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home" title="Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="NOVA NESTING AI logo" width={120} height={100}/></a>}
function Nav(){return <header className="nav-wrap"><nav className="nav shell"><Brand/><div className="nav-links"><a href="#tools">Tools</a><a href="#features">Features</a><a href="/trame-preview">NOVA Trame</a><a href="#resources">Resources</a><a href="/guides">Guides</a></div></nav></header>}
function ProductCard({p,index}){const slug=SLUGS[p.name]||"production-tools";const hi=index===0||!!p.available;const card=<><div className="product-card-top"><div className="product-tag-stack" style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:8}}><span className={hi?"product-status-active":""}>{p.tag}</span>{p.platform&&<small className="product-platform" style={{fontSize:13,fontWeight:600,color:"#4b5254"}}>{p.platform}</small>}</div><div className={"product-icon "+(hi?"product-icon-active":"")}>{hi?<Zap size={18}/>:<Sparkles size={18}/>}</div></div><h3>{p.name}</h3>{p.price&&<p className="product-price">{p.price}</p>}<p>{p.description}</p><ul>{p.features.slice(0,4).map(x=><li key={x}><Check size={13}/>{x}</li>)}</ul></>;if(p.href)return <a href={p.href} className={"product-card"+(hi?" product-primary":"")}>{card}<span className="card-action">{p.cta||"Explore"} <ArrowRight size={14}/></span></a>;return index===0?<a href={"/tools/"+slug} className="product-card product-primary">{card}<span className="card-action">Explore features <ArrowRight size={14}/></span></a>:<article className="product-card">{card}</article>}
function ProductHeroVisual(){return <a href="#product-video" className="directory-hero-visual hero-product"><span className="hero-frame"><img src="/media/nova-nesting-tutorial-poster.webp" srcSet="/media/nova-nesting-tutorial-poster-640.webp 640w, /media/nova-nesting-tutorial-poster.webp 1280w" sizes="(max-width: 900px) 100vw, 620px" alt="The Nova Nesting panel open in Adobe Illustrator, next to the pattern pieces to scan" width={1280} height={699} fetchPriority="high" decoding="async"/><span className="hero-play"><Play size={16}/> Watch the 2:45 tutorial</span></span></a>}

// Section heading used by the Features, Workflow and Resources tabs.
function Head({eyebrow,title,children}){return <div className="landing-section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div><div>{children}</div></div>}
function FeatureGrid({items}){return <div className="value-grid">{items.map(([Icon,label,title,text],i)=><article className="value-card" key={title}><span className="value-icon"><Icon size={18} strokeWidth={1.8}/></span><small>0{i+1} / {label}</small><h3>{title}</h3><p>{text}</p></article>)}</div>}
function StepGrid({steps}){return <div className="landing-step-grid">{steps.map(([n,title,text])=><article key={n}><b>{n}</b><h3>{title}</h3><p>{text}</p></article>)}</div>}

function ProductVideo(){return <section id="product-video" className="product-video-section"><div className="shell product-video-layout"><div className="product-video-copy"><h2>See the workflow.<br/><em>Not just the promise.</em></h2><p>Watch a Nova Nesting run from start to finish, then try the same steps on your own files with the 7-day free trial.</p></div><div className="product-video-player"><div className="product-video-frame"><video controls playsInline preload="none" poster="/media/nova-nesting-tutorial-poster.webp" aria-label="Nova Nesting product walkthrough video"><source src="/media/nova-nesting-tutorial.mp4" type="video/mp4"/>Your browser cannot play this video. <a href="/media/nova-nesting-tutorial.mp4">Download it instead</a>.</video></div></div></div></section>}

function ToolsTab({c}){return <section id="tools" className="products-section shell">
  <div className="section-heading">
    <div><p className="eyebrow">THE TOOLKIT</p><h2>Two tools.<br/><em>Ready to use today.</em></h2></div>
    <div><p>Each tool does one job and has its own page with a full feature list, written guides and license options. Both start with a 7-day free trial on your own files.</p><a className="feature-link" href="/license">See Nova Nesting license options <ArrowRight size={15}/></a><a className="feature-link" href="/trame-preview#pricing">See NOVA Trame pricing <ArrowRight size={15}/></a></div>
  </div>
  <div className="product-grid">{c.products.cards.map((p,i)=><ProductCard key={p.name} p={p} index={i}/>)}</div>
</section>}

function FeaturesTab(){return <>
  <section id="features" className="landing-features shell">
    <Head eyebrow="NOVA NESTING · IN ADOBE ILLUSTRATOR" title={<>The matching you do by eye,<br/><em>done in one run.</em></>}>
      <p>Nova Nesting reads the pattern outlines on your artboard, finds the design that belongs to each one and lines it up. You check the result and save.</p>
      <a className="feature-link" href="/tools/nest-pro">See every feature <ArrowRight size={15}/></a>
    </Head>
    <FeatureGrid items={NESTING_FEATURES}/>
  </section>
  <section className="landing-features shell">
    <Head eyebrow="NOVA TRAME · IN ADOBE PHOTOSHOP" title={<>Halftones for DTF,<br/><em>set up for your print size.</em></>}>
      <p>NOVA Trame builds DTF halftones from your artwork, with the dot frequency calculated from the document’s real print size.</p>
      <a className="feature-link" href="/trame-preview">Explore NOVA Trame <ArrowRight size={15}/></a>
    </Head>
    <FeatureGrid items={TRAME_FEATURES}/>
  </section>
  <section className="landing-standards shell">
    <div className="standards-heading"><p className="eyebrow">BUILT TO BE CHECKED</p><h2>Automation that<br/>shows its work.</h2></div>
    <div className="standards-list">{TRUST.map(([Icon,title,text])=><div key={title}><Icon/><span><b>{title}</b><small>{text}</small></span></div>)}</div>
  </section>
</>}

function WorkflowTab(){return <>
  <ProductVideo/>
  <section id="workflow" className="landing-workflow"><div className="shell">
    <Head eyebrow="NOVA NESTING · IN ADOBE ILLUSTRATOR" title={<>From pattern file<br/><em>to marker, in four steps.</em></>}>
      <p>Nova Nesting runs inside Illustrator, on the pattern file you already have open. Load the sizes, scan, nest, then check the result before you export.</p>
      <a className="feature-link" href="/tools/nest-pro/articles/nesting-workflow">Read the full workflow <ArrowRight size={15}/></a>
    </Head>
    <StepGrid steps={NESTING_STEPS}/>
  </div></section>
  <section className="landing-workflow"><div className="shell">
    <Head eyebrow="NOVA TRAME · IN ADOBE PHOTOSHOP" title={<>From artwork<br/><em>to a RIP-ready file.</em></>}>
      <p>NOVA Trame installs as a regular Photoshop panel, without Creative Cloud.</p>
      <a className="feature-link" href="/trame-preview/guide">Read the NOVA Trame guide <ArrowRight size={15}/></a>
    </Head>
    <StepGrid steps={TRAME_STEPS}/>
  </div></section>
</>}

function ResourcesTab(){return <>
  <section id="resources" className="landing-features shell">
    <Head eyebrow="GUIDES & SUPPORT" title={<>Read how it works<br/><em>before you commit.</em></>}>
      <p>Every step is written down, with the defaults spelled out. If something is still unclear, email us before you buy.</p>
      <a className="feature-link" href="/guides">Browse all guides <ArrowRight size={15}/></a>
    </Head>
    <div className="article-grid">{GUIDES.map(g=><a className="article-card" key={g.href} href={g.href}><div className="article-art" style={{height:84}}><span>{g.tag}</span></div><div className="article-meta"><span>{g.kind}</span></div><h3>{g.title}</h3><p>{g.text}</p><strong>Read guide <ArrowRight size={13}/></strong></a>)}</div>
  </section>
  <section className="resource-strip"><div className="shell resource-inner">
    <div><p className="eyebrow">BEFORE YOU BUY</p><h2>Know exactly what<br/>you’re getting.</h2><p>License periods, prices and the number of computers each plan covers are listed on one page. Terms, refund policy and privacy notice are public. Questions first? Email <a href="mailto:support@ainovanesting.pro" style={{textDecoration:"underline"}}>support@ainovanesting.pro</a>.</p></div>
    <div className="directory-actions"><a className="button outline" href="/license">Nova Nesting licenses <ArrowRight size={15}/></a><a className="button outline" href="/trame-preview#pricing">NOVA Trame pricing <ArrowRight size={15}/></a><a className="button outline" href="/policies#refunds">Refund policy <ArrowRight size={15}/></a></div>
  </div></section>
</>}


const FAQ=[
  ["What is Nova Nesting?","Nova Nesting is a set of production tools for apparel makers. It includes Nova Marker Making and Nesting for Adobe Illustrator and NOVA Trame for Adobe Photoshop."],
  ["What does Nova Nesting do in Illustrator?","Nova Nesting is a marker making and nesting panel for Adobe Illustrator. You scan the pattern pieces of each size and enter the quantity per size. It pairs the sizes into the fewest markers, nests each marker across your fabric width with the Sparrow engine, checks the result and exports the marker files with a CSV report."],
  ["Does Nova Nesting save or export my file automatically?","It never overwrites your pattern file. When you scan a size, the design is saved in the Nova Nest library, so you can close the pattern file afterwards. If a file has unsaved changes, it is saved as a new file instead of being overwritten. The marker files and the CSV report are exported only when you click Export and choose a folder."],
  ["What does the Check step do?","After nesting, the markers open in Illustrator for you to review. The panel checks the piece count, the gaps and the marker scale, and that every piece still carries the design that was scanned. Errors stop the export until you fix them; warnings tell you what to inspect."],
  ["What is NOVA Trame?","NOVA Trame is a Photoshop plugin with 180 halftone styles for DTF printing on black and white shirts. The dot frequency (LPI) is set from your print size, and a live preview shows the result before you apply it."],
  ["Can I try the tools before I buy?","Yes. Both tools start with a 7-day free trial, so you can test them on your own patterns and artwork."],
  ["How do I get help?","Read the step-by-step guides, or email support@ainovanesting.pro. License periods, prices, refund policy and terms are listed on the site."]
];
function Faq(){return <section id="faq" className="landing-features shell">
  <Head eyebrow="FAQ" title={<>Questions before<br/><em>you start?</em></>}><p>Short answers about both tools. The guides explain every step in detail.</p></Head>
  <div style={{display:"grid",gap:10,marginTop:8}}>{FAQ.map(([q,a])=><details key={q} style={{border:"1px solid #2a3031",background:"#15191a",borderRadius:14,padding:"16px 20px"}}><summary style={{cursor:"pointer",fontWeight:700,fontSize:15,color:"#f2f2ef"}}>{q}</summary><p style={{margin:"12px 0 0",fontSize:14,lineHeight:1.7,color:"#9a9f9f"}}>{a}</p></details>)}</div>
</section>}

function Home(){
  const[c,setC]=useState(defaultContent);
  useEffect(()=>{try{const raw=localStorage.getItem(STORAGE);if(raw)setC(renameBrand(JSON.parse(raw)));}catch{}},[]);
  const theme=useMemo(()=>({'--page-bg':c.theme.pageBg,'--surface':c.theme.surface,'--surface2':c.theme.surface2,'--text':c.theme.text,'--muted':c.theme.muted,'--line':c.theme.line,'--accent':c.theme.accent,'--accent-text':c.theme.accentText,'--dark-band':c.theme.darkBand,'--soft-band':c.theme.softBand,'--radius':c.theme.radius+"px"}),[c.theme]);
  // All sections are visible one after another (nothing is hidden), so every word on the page can be read by visitors and search engines. A hash such as #features scrolls to that section.
  useEffect(()=>{const apply=()=>{const h=window.location.hash.replace("#","");if(TABS.includes(h)||h==="faq"){requestAnimationFrame(()=>{const el=document.getElementById(h);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});});}};apply();window.addEventListener("hashchange",apply);return()=>window.removeEventListener("hashchange",apply);},[]);
  return <main id="top" style={theme}>
    <Nav/>
    <section className="directory-hero shell">
      <div className="directory-hero-copy">
        <p className="eyebrow">PRODUCTION SOFTWARE FOR ADOBE ILLUSTRATOR AND PHOTOSHOP</p>
        <h1 className="hero-h1-seo">Apparel nesting and DTF halftone tools for Illustrator and Photoshop</h1>
        <p className="hero-tagline">Less manual work.<br/><em>Full control.</em></p>
        <p className="directory-lead">Nova Nesting makes your markers in Illustrator: scan each size, pair sizes, nest on the fabric width and export the files. NOVA Trame turns artwork into DTF-ready halftones in Photoshop. Try either one free for 7 days, on your own files.</p>
        <div className="directory-actions"><a className="button dark" href="/nest-pro/NOVA-NESTING-AI-Setup_v2.6.16.zip" download><Download size={16}/> Free trial for Illustrator</a><a className="button outline" href="/trame/NOVA-NESTING-TRAME-SET_UP.zip" download><Download size={15}/> Free trial for Photoshop</a></div>
        <p style={{margin:"16px 0 0",fontSize:14,color:"#9a9f9f"}}><a href="#tools" style={{textDecoration:"underline",textUnderlineOffset:3}}>Explore tools</a> &nbsp;·&nbsp; <a href="#workflow" style={{textDecoration:"underline",textUnderlineOffset:3}}>See the workflow</a></p>
        <ul style={{display:"flex",flexWrap:"wrap",gap:"8px 22px",listStyle:"none",padding:0,margin:"26px 0 0",fontSize:12,color:"#9a9f9f"}}>{["7-day free trial","Works on your own files","Email support"].map(t=><li key={t} style={{display:"flex",alignItems:"center",gap:7}}><Check size={14} color="#35d07f"/>{t}</li>)}</ul>
      </div>
      <ProductHeroVisual/>
    </section>
    <div id="panel" style={{scrollMarginTop:78}}>
      <div className="home-panel"><ToolsTab c={c}/></div>
      <div className="home-panel"><FeaturesTab/></div>
      <div className="home-panel"><WorkflowTab/></div>
      <div className="home-panel"><ResourcesTab/></div>
      <Faq/>
    </div>
    <footer className="footer shell"><span>{c.site.footerLeft}</span><nav className="footer-legal" aria-label="Footer"><a href="/tools/nest-pro">Nova Nesting</a><a href="/trame-preview">NOVA Trame</a><a href="/guides">Guides</a><a href="/faq">FAQ</a><a href="/changelog">Changelog</a><a href="/about">About</a><a href="/policies#terms">Terms</a><a href="/policies#refunds">Refunds</a><a href="/policies#license">License</a><a href="/policies#privacy">Privacy</a><a href="/support">Support</a></nav><span>© 2026 Nova Nesting</span></footer>
  </main>;
}
export default Home;
