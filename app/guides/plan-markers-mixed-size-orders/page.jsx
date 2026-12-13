import SeoArticle, { articleMetadata } from "../seo-article";
import { SEO_ARTICLES } from "../seo-articles";
const article = SEO_ARTICLES.find((a) => a.slug === "plan-markers-mixed-size-orders");
export const metadata = articleMetadata(article);
export default function Page() { return <SeoArticle article={article}/>; }
