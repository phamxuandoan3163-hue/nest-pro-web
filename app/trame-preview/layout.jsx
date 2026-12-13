export const metadata = {
  title: "NOVA Trame: DTF Halftone Plugin for Photoshop",
  description: "180 halftone styles for DTF printing on black and white shirts. LPI set from your print size, live preview and white underbase. Free 7-day trial.",
  alternates: { canonical: "/trame-preview", languages: { en: "/trame-preview", vi: "/trame-preview/vi", "x-default": "/trame-preview" } },
  openGraph: {
    title: "NOVA Trame: DTF Halftone Plugin for Photoshop",
    description: "180 halftone styles for DTF printing on black and white shirts, with print-size LPI and a live preview.",
    type: "website",
    url: "/trame-preview",
    images: [{ url: "/media/og-home.png", width: 1200, height: 630, alt: "NOVA Trame DTF halftone plugin for Photoshop" }]
  },
  twitter: { card: "summary_large_image", title: "NOVA Trame: DTF Halftone Plugin for Photoshop", description: "180 halftone styles for DTF printing on black and white shirts, in Photoshop.", images: ["/media/og-home.png"] }
};


// Keep the offers in step with the plans on the page.


export default function TrameLayout({ children }) {
  // Paddle.js (checkout) is the only third-party script on these pages: open its connection early.
  return <>
    <link rel="preconnect" href="https://cdn.paddle.com" crossOrigin="anonymous"/>
    {children}
  </>;
}
