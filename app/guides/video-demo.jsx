import NavLinks from "../nav-links";
export function videoMetadata(a) {
 const url="/guides/"+a.slug;
 return {title:a.name,description:a.description,alternates:{canonical:url},openGraph:{title:a.name,description:a.description,url,type:"website",images:[{url:a.poster,alt:a.name}]}};
}
export default function VideoDemo({demo:a}) {
 return <main className="article-page"><header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link"><img src="/media/nova-nesting-logo-200.webp" alt="Nova Nesting" className="brand-mark-img" width={120} height={100}/></a><NavLinks/></nav></header><div className="shell article-breadcrumb"><a href="/">Home</a><span>/</span><a href="/guides">Guides</a><span>/</span><span>Video demo</span></div><article className="article-body shell"><h1>{a.name}</h1><video src={a.video} poster={a.poster} controls playsInline preload="metadata" style={{display:"block",width:"100%",height:"auto",background:"#000"}} aria-label={a.name}/><p className="article-intro">{a.description}</p><h2>Try the workflow yourself</h2><ol>{a.steps.map(s=><li key={s}>{s}</li>)}</ol><p>This is a companion workflow summary, not a verbatim transcript. Follow the full written guide for setup and review details.</p><div className="guides-hero-actions"><a className="button dark" href={a.product}>Explore the plugin</a><a className="button outline" href={a.guide}>Read the full guide</a></div></article><footer className="footer shell"><a href="/">Nova Nesting</a><a href="/guides">All guides</a><a href="/support">Support</a></footer></main>;
}
