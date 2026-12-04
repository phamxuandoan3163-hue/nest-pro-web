import ContentPage, { pageMetadata } from "../content-page";

export const metadata = pageMetadata({
  title: "About NovaNesting | Apparel Production Software",
  description: "NovaNesting (Nova Nesting) develops software for apparel design and production: marker making and nesting for Adobe Illustrator and DTF halftones for Photoshop. 7-day free trial.",
  path: "/about"
});

const SITE = "https://www.ainovanesting.pro";
const ABOUT_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": SITE + "/about#page",
  url: SITE + "/about",
  name: "About NovaNesting",
  inLanguage: "en",
  isPartOf: { "@id": SITE + "/#site" },
  mainEntity: { "@id": SITE + "/#org" }
};

export default function AboutPage() {
  return (
    <ContentPage path="/about" crumb="About" eyebrow="ABOUT" title="About NovaNesting" intro="NovaNesting develops software tools for apparel design and production." schema={ABOUT_SCHEMA}>
      <section className="article-section"><div><h2>Who we are</h2><p>NovaNesting (also written Nova Nesting) develops software tools for apparel design and production. Its tools are designed for apparel designers, pattern makers, custom jersey and sublimation teams, and DTF print shops. The official website is www.ainovanesting.pro.</p></div></section>
      <section className="article-section"><div><h2>What we make</h2><p><a href="/tools/nest-pro">Nova Marker Making and Nesting</a> is an Adobe Illustrator panel that scans the pattern pieces of each size, pairs the sizes, nests the markers across your fabric width and exports marker files with a CSV report. <a href="/trame-preview">NOVA Trame</a> is an Adobe Photoshop panel with 130 halftone styles for DTF printing on black and white shirts. Both start with a 7-day free trial on your own files.</p></div></section>
      <section className="article-section"><div><h2>How we work</h2><p>Each tool does one job and is documented step by step in the guides. We publish release notes for every version on the changelog page, and we describe what the tools do and what they do not do, so you can judge them on your own patterns and artwork.</p></div></section>
      <section className="article-section"><div><h2>Contact</h2><p>Email <a href="mailto:support@ainovanesting.pro">support@ainovanesting.pro</a> for help with licenses, activation and setup, or with questions before you buy. Payments are handled by Paddle, which emails your license key after checkout. Terms, refunds and privacy are on the policies page.</p></div></section>
      <div className="guides-hero-actions"><a className="button dark" href="/support">Visit support</a><a className="button outline" href="/policies">Read the policies</a></div>
    </ContentPage>
  );
}
