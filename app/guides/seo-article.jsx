import NavLinks from "../nav-links";
import JsonLd from "../json-ld";
import { SEO_ARTICLES } from "./seo-articles";

const SITE = "https://www.ainovanesting.pro";
const names = {
  "/tools/nest-pro": "Explore Nova Nesting",
  "/trame-preview": "Explore NOVA Trame",
  "/trame-preview#effects": "View 24 halftone examples",
  "/trame-preview/guide": "NOVA Trame usage guide",
  "/tools/nest-pro/articles/getting-started": "Getting started with Nova Nesting",
  "/tools/nest-pro/articles/how-silhouette-matching-works": "How silhouette matching works",
  "/tools/nest-pro/articles/nesting-workflow": "Nesting and Laser Cut workflow",
  "/tools/nest-pro/articles/laser-stroke-output": "Inside and outside laser strokes",
  ...Object.fromEntries(SEO_ARTICLES.map(a => ["/guides/" + a.slug, a.title]))
};
export function ArticleLinks({ article }) {
  return <section className="article-section"><div><h2>Related reading</h2><ul>{article.links.map(href => <li key={href}><a href={href}>{names[href] || href}</a></li>)}</ul></div></section>;
}
export function ArticleSections({ article }) {
  return <>{article.sections.map(([title, text]) => <section className="article-section" key={title}><div><h2>{title}</h2><p>{text}</p></div></section>)}<ArticleLinks article={article}/></>;
}
export function articleMetadata(a) {
  const url = "/guides/" + a.slug;
  return { title: a.title, description: a.description, alternates: {canonical: url}, openGraph: {title:a.title,description:a.description,url,type:"article",images:[{url:"/media/og-home.png",width:1200,height:630,alt:"Nova Nesting production tools"}]}, twitter:{card:"summary_large_image",title:a.title,description:a.description,images:["/media/og-home.png"]}};
}
export default function SeoArticle({ article: a }) {
  const url = SITE + "/guides/" + a.slug;
  const product = a.product === "nest" ? "/tools/nest-pro" : "/trame-preview";
  const schema = {"@context":"https://schema.org","@graph":[
    {"@type":"Article",headline:a.title,description:a.description,mainEntityOfPage:url,publisher:{"@id":SITE+"/#org"},image:SITE+"/media/og-home.png"},
    {"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:SITE+"/"},{"@type":"ListItem",position:2,name:"Guides",item:SITE+"/guides"},{"@type":"ListItem",position:3,name:a.title,item:url}]}
  ]};
  return <main className="article-page">
    <JsonLd data={schema}/>
    <header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link" aria-label="Nova Nesting home"><img src="/media/nova-nesting-logo.webp" alt="Nova Nesting" className="brand-mark-img" width={120} height={100}/></a><NavLinks/></nav></header>
    <div className="shell article-breadcrumb"><a href="/">Home</a><span>/</span><a href="/guides">Guides</a><span>/</span><span>{a.title}</span></div>
    <article className="article-body shell"><span className="status-label"><i/> PRACTICAL GUIDE</span><h1>{a.title}</h1><p className="article-intro">{a.description}</p><ArticleSections article={a}/><div className="guides-hero-actions"><a className="button dark" href={product}>{names[product]}</a><a className="button outline" href="/guides">All guides</a></div></article>
    <footer className="footer shell"><a href="/">Nova Nesting</a><a href="/guides">All guides</a><a href="/support">Support</a></footer>
  </main>;
}
