import ContentPage, { pageMetadata } from "../content-page";

export const metadata = pageMetadata({
  title: "Changelog: Nova Nesting and NOVA Trame",
  description: "Release notes for the Nova Nesting panel for Illustrator and the NOVA Trame panel for Photoshop, newest first.",
  path: "/changelog"
});

// Condensed from each product's own release notes (README inside the download package). Dates are the days the release was published.
const NESTING = [
  ["2.6.17", "2026-12-16", ["Fixed markers not keeping the ICC color profile of the scanned design file. The marker and the exported .ai files now use and embed the same profile as the design file, so colors no longer shift in the RIP. Scan the sizes again to record their profile.", "The Log shows the profile of each marker and warns when a file ends up with another profile or the sizes come from files with different profiles."]],
  ["2.6.16", "2026-11-29", ["New pattern check in the Check step: every piece's design is compared with the scanned piece. If the design changed, the marker cannot be exported. A rotated or scaled pattern that comes from another pattern file gets a warning, because its print may shift."]],
  ["2.6.15", "2026-11-29", ["Fixed the print of pieces with a rotated or scaled Pattern swatch shifting in the marker. The marker file is now built from a copy of the pattern file, so the print stays exactly as scanned.", "Fixed an Illustrator error when a pattern file's ruler origin lies far from its artboard."]],
  ["2.6.14", "2026-11-29", ["The design is no longer expanded: a Pattern swatch stays a Pattern swatch in the marker.", "Fixed the print of a Pattern swatch shifting against the outline when a piece is copied into the marker.", "Fixed garbled text in the panel."]],
  ["2.6.13", "2026-11-29", ["Fixed a shifted print on pieces filled with a Pattern swatch, and pieces wrongly reported as missing on later runs."]],
  ["2.6.12", "2026-11-28", ["Fixed Illustrator being blocked for minutes when many pieces were pruned: all pieces in one file now share a single 60-second budget.", "Fixed an empty compound path left behind when an outline had too few points."]],
  ["2.6.11", "2026-11-28", ["Fixed artwork placed at the wrong position when a design had uneven padding around its silhouette."]],
  ["2.6.10", "2026-11-27", ["Buy & renew now opens the pricing page even before the panel has contacted the license server.", "The panel package is digitally signed."]],
  ["2.6.9", "2026-11-27", ["The panel re-checks the license with the server every 15 minutes and before Pair or Nest, so refunded or revoked keys stop working without reopening the panel. Offline use keeps the 24-hour grace."]],
  ["2.6.8", "2026-11-27", ["Fixed the layout of the update notice."]],
  ["2.6.7", "2026-11-27", ["The release package no longer includes the debug file."]],
  ["2.6.6", "2026-11-27", ["Progress is shown inside the panel only, so the bar appears immediately when Pair or Nest starts."]],
  ["2.6.5", "2026-11-26", ["Each time the panel opens it starts on the Scan step with no results from the previous order (the size list is kept).", "Result tables scroll sideways instead of wrapping file names letter by letter."]]
];
const TRAME = [
  ["1.5.0", ["New Edge section for square and rectangular art: soften or stylize the border with 9 edge styles (soft shrinking dots, speckle spray, rough grunge, torn paper, dry brush, pitted, paint splatter, soft oval), plus edge width, roughness and corner radius. Works with every style, 1-color print, CMYK and spot colors.", "24 new streetwear styles, 180 in total: 11 grunge halftones (splatter dots, dry-brush dots, grunge block, sliced dots and threshold, grunge drip, dirty spray, brush lines, gap-line dots, scratched dots, wild mix) and 13 full-color effects that keep your design colors (grunge, splatter, dry brush, scratches, crackle, line gaps, streetwear wear, street mix, peeling, dirty texture, pink/teal split, slice glitch, color noise bars)."]],
  ["1.4.0", ["26 new styles, 156 in total: 16 Vintage Distressed styles (aged crackle, washed, scratched, squeegee drag, flaking ink, canvas, worn stamp, heavy wear, sun faded and more) and 10 streetwear styles (big pop dots, scanlines, glitch lines, spray paint, drip, ink bleed, bleach wash, torn xerox, gritty dots, grunge stencil).", "New 1-color print switch for every style: multi-color art is halftoned in one ink, and one-color art (logos, text) keeps its color with a built-in tone (vertical, horizontal, radial, dense edges or mottle).", "Fade, distress and negative dots now work with every style in 1-color mode."]],
  ["1.3.2", ["When working offline, if the computer's date and time have been set back, the panel shows \"Wrong date/time\" and pauses until it is corrected. No new activation is needed.", "Fixed offline activation being lost after reopening Photoshop.", "A panel left open now re-checks the license each time you click Apply."]],
  ["1.3.1", ["Larger logo in the panel header."]],
  ["1.3.0", ["The Update button now downloads, checks and installs the new version for you. Quit Photoshop completely and reopen it afterwards."]],
  ["1.2.1", ["New logo in the panel header."]],
  ["1.2.0", ["The panel shows a notice when a new version is available."]],
  ["1.1.0", ["License: enter a key, or start a 7-day trial (once per computer).", "The panel checks the license each time it opens and shows a renewal link when it expires.", "Works with Photoshop CC 2015 and later."]]
];

export default function ChangelogPage() {
  return (
    <ContentPage path="/changelog" crumb="Changelog" eyebrow="RELEASE NOTES" title="Changelog" intro="What changed in each release of the Nova Nesting panel for Illustrator and the NOVA Trame panel for Photoshop. Newest first.">
      <section className="article-section">
        <div>
          <h2>Nova Nesting for Illustrator</h2>
          {NESTING.map(([v, d, items]) => (
            <div key={v} style={{ marginTop: 20 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>Version {v} <span style={{ fontWeight: 400, fontSize: 14, opacity: 0.65 }}>· {d}</span></h3>
              <ul style={{ margin: 0, paddingLeft: 20 }}>{items.map((t) => <li key={t} style={{ margin: "4px 0" }}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section className="article-section">
        <div>
          <h2>NOVA Trame for Photoshop</h2>
          {TRAME.map(([v, items]) => (
            <div key={v} style={{ marginTop: 20 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>Version {v}</h3>
              <ul style={{ margin: 0, paddingLeft: 20 }}>{items.map((t) => <li key={t} style={{ margin: "4px 0" }}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <div className="article-bottom"><p>Ready to try the latest version?</p><a className="button dark" href="/tools/nest-pro">Explore Nova Nesting</a></div>
    </ContentPage>
  );
}
