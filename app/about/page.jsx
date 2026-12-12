import ContentPage, { pageMetadata } from "../content-page";

export const metadata = pageMetadata({
  title: "About Nova Nesting and contact",
  description: "Nova Nesting makes production tools for apparel makers: marker making and nesting in Illustrator, and DTF halftones in Photoshop. Contact and policies.",
  path: "/about"
});

export default function AboutPage() {
  return (
    <ContentPage path="/about" crumb="About" eyebrow="ABOUT" title="About Nova Nesting" intro="Nova Nesting builds production tools for apparel makers and print shops.">
      <section className="article-section"><div><h2>What we make</h2><p>Nova Marker Making and Nesting is an Adobe Illustrator panel that scans the pattern pieces of each size, pairs the sizes, nests the markers across your fabric width and exports marker files with a CSV report. NOVA Trame is an Adobe Photoshop panel with 180 halftone styles for DTF printing on black and white shirts. Both start with a 7-day free trial on your own files.</p></div></section>
      <section className="article-section"><div><h2>How we work</h2><p>Each tool does one job and is documented step by step in the guides. We publish release notes for every version on the changelog page, and we describe what the tools do and what they do not do, so you can judge them on your own patterns and artwork.</p></div></section>
      <section className="article-section"><div><h2>Contact</h2><p>Email <a href="mailto:support@ainovanesting.pro">support@ainovanesting.pro</a> for help with licenses, activation and setup, or with questions before you buy. Payments are handled by Paddle, which emails your license key after checkout. Terms, refunds and privacy are on the policies page.</p></div></section>
      <div className="guides-hero-actions"><a className="button dark" href="/support">Visit support</a><a className="button outline" href="/policies">Read the policies</a></div>
    </ContentPage>
  );
}
