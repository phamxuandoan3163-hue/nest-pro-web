const SITE = "https://www.ainovanesting.pro";
export const TRAME_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "NOVA Trame",
      applicationCategory: "DesignApplication",
      operatingSystem: "Windows, macOS",
      description: "Photoshop plugin with 180 halftone styles for DTF printing on black and white shirts.",
      url: SITE + "/trame-preview",
      publisher: { "@id": SITE + "/#org" },
      offers: [
        { "@type": "Offer", name: "Free trial (7 days)", price: "0", priceCurrency: "USD" },
        { "@type": "Offer", name: "Monthly", price: "5", priceCurrency: "USD" },
        { "@type": "Offer", name: "Yearly", price: "50", priceCurrency: "USD" },
        { "@type": "Offer", name: "Yearly Pro", price: "60", priceCurrency: "USD" }
      ]
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "NOVA Trame" }
      ]
    }
  ]
};
