const SITE = "https://www.ainovanesting.pro";
export const NEST_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Nova Marker Making and Nesting",
      applicationCategory: "DesignApplication",
      operatingSystem: "Windows, macOS",
      description: "Scan each size, pair sizes into the fewest markers, nest each marker on your fabric width and export marker .ai files with a CSV report in Adobe Illustrator.",
      url: SITE + "/tools/nest-pro",
      publisher: { "@id": SITE + "/#org" },
      offers: [
        { "@type": "Offer", name: "Free trial (7 days)", price: "0", priceCurrency: "USD" },
        { "@type": "Offer", name: "Monthly (30 days)", price: "9.90", priceCurrency: "USD" },
        { "@type": "Offer", name: "Annual (1 computer)", price: "63.90", priceCurrency: "USD" },
        { "@type": "Offer", name: "Annual Pro (up to 2 computers)", price: "95.90", priceCurrency: "USD" }
      ]
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Nova Nesting" }
      ]
    }
  ]
};
