// Media and fonts are served from this site and change rarely, so browsers and the CDN may
// cache them for a year. When you replace one of these files, give the new file a new name
// (for example nova-nesting-demo-v2.mp4) so visitors do not keep the old copy.
const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

module.exports = {
  // Permanent redirects keep old links and search results working after a URL is renamed.
  async redirects() {
    return [
      // One address per page for Google: the bare domain and the vercel.app address both
      // serve the same site, so they send visitors and crawlers to www permanently.
      { source: "/:path*", has: [{ type: "host", value: "ainovanesting.pro" }], destination: "https://www.ainovanesting.pro/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "nest-pro-web.vercel.app" }], destination: "https://www.ainovanesting.pro/:path*", permanent: true },
      // Articles that described the old matching and laser workflow now point to the current workflow guide.
      { source: "/tools/nest-pro/articles/scan-modes", destination: "/tools/nest-pro/articles/nesting-workflow", permanent: true },
      { source: "/tools/nest-pro/articles/how-silhouette-matching-works", destination: "/tools/nest-pro/articles/nesting-workflow", permanent: true },
      { source: "/tools/nest-pro/articles/laser-stroke-output", destination: "/tools/nest-pro/articles/nesting-workflow", permanent: true },
      { source: "/guides/jersey-artwork-placement", destination: "/guides/marker-making-and-nesting-illustrator", permanent: true },
      { source: "/guides/apparel-laser-cut-preparation", destination: "/guides/marker-making-and-nesting-illustrator", permanent: true },
      { source: "/license", destination: "/tools/nest-pro#licensing", permanent: true }
    ];
  },
  async headers() {
    return [
      { source: "/media/:path*", headers: longCache },
      { source: "/fonts/:path*", headers: longCache }
    ];
  }
};
