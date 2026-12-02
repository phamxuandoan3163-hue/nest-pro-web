import ContentPage, { pageMetadata } from "../../content-page";
import data from "../styles.json";

export const metadata = pageMetadata({
  title: "130 DTF Halftone Styles: Full List",
  description: "Every halftone style in NOVA Trame for DTF printing on black and white shirts, grouped by type, with the plan that unlocks each group.",
  path: "/trame-preview/styles"
});

// Same labels and plan mapping as the product page.
const LABELS = { basic: "Basic", street: "Grunge", shape: "Shapes", pattern: "Patterns", trend: "Trends", vintage: "Vintage", color: "Color" };
const PLAN = { basic: "Free trial and all plans", street: "Monthly and above", shape: "Monthly and above", pattern: "Monthly and above", trend: "Yearly and above", vintage: "Yearly Pro", color: "Yearly Pro" };

export default function StylesPage() {
  const groups = data.groups.map((g) => ({ ...g, label: LABELS[g.id] || g.id, styles: data.styles.filter((s) => s.group === g.id) }));
  return (
    <ContentPage path="/trame-preview/styles" crumb="NOVA Trame styles" eyebrow="STYLE LIBRARY" title="130 DTF halftone styles in NOVA Trame" intro={`NOVA Trame has ${data.styles.length} halftone styles in ${groups.length} groups for DTF printing on black and white shirts. Try the Basic group free for 7 days; the other groups are unlocked by the plan shown on each group.`}>
      {groups.map((g) => (
        <section className="article-section" key={g.id} id={g.id}>
          <div>
            <h2>{g.label} styles ({g.styles.length})</h2>
            <p>Included in: {PLAN[g.id]}.{g.id === "color" ? " The Color group only appears for the DTF white shirt mode." : ""}</p>
            <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 12 }}>
              {g.styles.map((s) => (
                <li key={s.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: 12, border: "1px solid #2a2f31", borderRadius: 12, background: "#14181a" }}>
                  <img src={"/trame/icons/" + s.id + ".png"} alt="" width={48} height={48} loading="lazy" style={{ borderRadius: 8, flexShrink: 0 }} />
                  <span><b style={{ display: "block", fontSize: 15 }}>{s.name}</b><span style={{ display: "block", fontSize: 13, lineHeight: 1.5, opacity: 0.75, marginTop: 3 }}>{s.desc}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <div className="article-bottom"><p>Check a style on your own artwork before you buy.</p><a className="button dark" href="/trame-preview">Explore NOVA Trame</a></div>
    </ContentPage>
  );
}
