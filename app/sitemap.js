import { VIDEO_DEMOS } from "./guides/video-demos";
const BASE = "https://www.ainovanesting.pro";

// Only public, indexable pages that answer HTTP 200 belong here: no redirects (such as /license),
// no "coming soon" pages (Sticker Layout, Production Tools are noindex until they launch), no ZIP files.
// lastModified is the day the page content last changed in a meaningful way (YYYY-MM-DD).
// Update it when you edit a page; do not use the build time, Google stops trusting it.
const PAGES = [
  ...VIDEO_DEMOS.map(a => ["/guides/"+a.slug, "monthly", 0.7, "2026-12-01"]),
  ["/", "weekly", 1.0, "2026-12-02"],
  ["/tools/nest-pro", "weekly", 0.9, "2026-12-16"],
  ["/trame-preview", "weekly", 0.9, "2026-11-28"],
  ["/guides", "weekly", 0.8, "2026-12-14"],
  ["/guides/sportswear-production-workflow", "monthly", 0.7, "2026-12-02"],
  ["/guides/marker-making-and-nesting-illustrator", "monthly", 0.7, "2026-12-02"],
  ["/guides/dtf-halftone-print-preparation", "monthly", 0.7, "2026-12-01"],
  ["/guides/black-shirt-halftones", "monthly", 0.7, "2026-12-01"],
  ["/guides/white-shirt-halftones", "monthly", 0.7, "2026-12-01"],
  ["/guides/dtf-dtg-screen-printing-halftones", "monthly", 0.7, "2026-12-01"],
  ["/guides/illustrator-nesting-alternatives", "monthly", 0.7, "2026-12-14"],
  ["/guides/dtf-halftone-plugin-alternatives", "monthly", 0.7, "2026-12-14"],
  ["/guides/fix-white-haze-dtf-prints", "monthly", 0.7, "2026-12-13"],
  ["/guides/dtf-halftone-lpi-by-print-size", "monthly", 0.7, "2026-12-13"],
  ["/guides/nova-trame-vs-dtprep", "monthly", 0.7, "2026-12-13"],
  ["/guides/sublimation-jersey-nesting-illustrator", "monthly", 0.7, "2026-12-13"],
  ["/guides/plan-markers-mixed-size-orders", "monthly", 0.7, "2026-12-13"],
  ["/guides/tach-trame-dtf-ao-den-photoshop", "monthly", 0.7, "2026-12-13"],
  ["/tools/nest-pro/articles/getting-started", "monthly", 0.8, "2026-12-02"],
  ["/tools/nest-pro/articles/nesting-workflow", "monthly", 0.7, "2026-12-02"],
  ["/trame-preview/vi", "monthly", 0.8, "2026-12-13"],
  ["/trame-preview/install", "monthly", 0.8, "2026-11-28"],
  ["/trame-preview/guide", "monthly", 0.8, "2026-11-28"],
  ["/trame-preview/styles", "monthly", 0.7, "2026-12-02"],
  ["/faq", "monthly", 0.7, "2026-12-02"],
  ["/changelog", "weekly", 0.6, "2026-12-16"],
  ["/about", "yearly", 0.4, "2026-12-02"],
  ["/support", "yearly", 0.5, "2026-11-20"],
  ["/policies", "yearly", 0.3, "2026-11-20"]
];

export default function sitemap() {
  return PAGES.map(([route, changeFrequency, priority, date]) => ({
    url: route === "/" ? `${BASE}/` : `${BASE}${route}`,
    lastModified: new Date(date),
    changeFrequency,
    priority,
    ...Object.fromEntries(VIDEO_DEMOS.filter(a=>route==="/guides/"+a.slug).map(a=>["videos",[{title:a.name,description:a.description,thumbnail_loc:BASE+a.poster,content_loc:BASE+a.video,duration:a.duration}]])),
    ...(route === "/trame-preview" ? { images: Array.from({length:24}, (_,i) => BASE + "/trame/effects/" + String(i+1).padStart(2,"0") + ".webp") } : {})
  }));
}
