import { notFound } from "next/navigation";




// `soon: true` pages are placeholders for tools that are not released yet. They stay reachable
// but are kept out of search (noindex) and out of the sitemap until the tool launches.
const PRODUCTS = {
  "nest-pro": {
    title: "Illustrator Nesting Plugin for Apparel Marker Making",
    description: "Illustrator nesting plugin for apparel: scan sizes, pair them into the fewest markers, nest on your fabric width, export .ai markers and a CSV report. Free 7-day trial."
  },
  "sticker-layout": {
    soon: true,
    title: "Sticker Layout — Product information",
    description: "Learn about the planned Sticker Layout workflow for sheet sizing, spacing, quantity planning and decal-cut margins."
  },
  "production-tools": {
    soon: true,
    title: "Production Tools",
    description: "Explore focused tools planned for repetitive Illustrator production and print-preparation tasks."
  }
};

// Structured data for the Nova Nesting product page. Keep the offers in step with the plans on the page.


export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = PRODUCTS[slug];
  if (!product) return { title: "Tool not found", robots: { index: false, follow: false } };
  return {
    title: product.title,
    description: product.description,
    alternates: { canonical: `/tools/${slug}` },
    ...(product.soon ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title: product.title, description: product.description, type: "website", url: `/tools/${slug}`, images: [{ url: "/media/og-home.png", width: 1200, height: 630, alt: "Nova Nesting: apparel nesting for Illustrator and DTF halftones for Photoshop" }] },
    twitter: { card: "summary_large_image", title: product.title, description: product.description, images: ["/media/og-home.png"] }
  };
}

export default async function ToolLayout({ children, params }) {
  const { slug } = await params;
  // Unknown product slugs return a real 404 instead of a 200 "not found" page.
  if (!PRODUCTS[slug]) notFound();
  return children;
}
