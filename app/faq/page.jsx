import ContentPage, { pageMetadata } from "../content-page";

export const metadata = pageMetadata({
  title: "FAQ: Nova Nesting and NOVA Trame",
  description: "Answers about the 7-day trial, licenses and computers, offline activation, updates, and how Nova Nesting and NOVA Trame work.",
  path: "/faq"
});

// Every answer below restates what the products' own documentation and the site's pricing pages already say.
const GROUPS = [
  ["Nova Nesting for Illustrator", [
    ["What does Nova Nesting do?", "Nova Nesting is a marker making and nesting panel for Adobe Illustrator. You scan the pattern pieces of each size and enter the quantity per size. The panel pairs the sizes into the fewest markers, nests each marker across your fabric width with the Sparrow engine, checks the result and exports .ai marker files with a CSV report."],
    ["How do I open the panel?", "Install it, restart Illustrator and open Window > Extensions > Nova Nesting AI. The panel can be switched between English, Vietnamese, Thai and Spanish."],
    ["Does it overwrite my pattern file?", "No. When you scan a size, the design is saved in the Nova Nest library, so you can close the pattern file afterwards. If a file has unsaved changes, it is saved as a new file instead of being overwritten. The marker files and the CSV report are exported only when you click Export and choose a folder."],
    ["What does the Check step do?", "The markers open in Illustrator for you to review. The panel checks the piece count, the gaps and the marker scale, and that every piece still carries the design that was scanned. Errors stop the export until you fix them and nest again."],
    ["Can I edit the size pairs?", "Yes. After the simulation, you can edit the pairs by hand, one file per line (for example S_M 100), and approve the pairing."]
  ]],
  ["NOVA Trame for Photoshop", [
    ["What does NOVA Trame do?", "NOVA Trame is a Photoshop panel for DTF halftones. It has 180 halftone styles for black and white shirts, sets the dot frequency (LPI) from your print size, shows a live preview and adds a white underbase on black shirts. You export a transparent PNG for your RIP."],
    ["Which styles are in the free trial?", "The 7-day trial opens the Basic group, which has 21 styles. Monthly includes 96 styles, Yearly includes 128 styles and Yearly Pro includes all 180. The full list is on the style library page."],
    ["Why is there a \"preview solid\" layer?", "After you apply a halftone, the result gets a bottom layer named \"preview solid\" in black or white, matching the shirt tab, so you can see it as on the shirt. Turn that layer off before you export the print file."],
    ["Which Photoshop versions work?", "NOVA Trame works with Photoshop CC 2015 and later, on Windows and macOS, and does not need Creative Cloud to install."]
  ]],
  ["Trial, licenses and billing", [
    ["How does the free trial work?", "Both tools start with a 7-day free trial, once per computer. The trial is started from inside the panel. No card, payment or email is needed."],
    ["How many computers can I use?", "For Nova Nesting, Annual covers 1 computer and Annual Pro is designed for up to 2 computers. The pricing section of each product page lists the plans and limits."],
    ["How do I get my license key?", "Pay at the secure Paddle checkout. Your license key is emailed to you straight away. Paste it into the panel and activate."],
    ["Does a plan renew automatically?", "It depends on the product. Nova Nesting licenses are one-time payments: they end at the end of the period you bought and never renew. NOVA Trame plans are subscriptions: Monthly renews every month and Yearly / Yearly Pro renew every year until you cancel. See the policies page for the details."],
    ["How do I cancel a NOVA Trame subscription?", "Use the subscription link in your Paddle receipt email, or email support@ainovanesting.pro. You keep access until the end of the period already paid."],
    ["Do prices include VAT?", "No. Prices are in USD and exclude VAT and local taxes. Taxes are calculated at checkout based on your country and shown before you pay."],
    ["Can I work offline?", "The panel checks the license online. After a successful check it keeps working offline for up to 24 hours. If the network is blocked, use offline activation: open the activation page in a browser, enter your key and device code, and paste the code it returns. If the computer's clock is set back, the panel pauses until the date and time are correct."],
    ["What about refunds?", "Read the refund policy on the policies page. It explains when a refund request is reviewed and what to include."]
  ]],
  ["Updates and support", [
    ["How do I update?", "The panels tell you when a new version is available. Use Update now in the panel, then restart the application. The release notes are on the changelog page."],
    ["Something failed. What should I send?", "Open the Log from the top right of the Nova Nesting panel (for NOVA Trame, click the status line under the Apply button and copy the log). Send it to support@ainovanesting.pro with your order reference and the step where it stopped. Never send passwords or payment details."]
  ]]
];

export default function FaqPage() {
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: GROUPS.flatMap(([, items]) => items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))) };
  return (
    <ContentPage path="/faq" crumb="FAQ" eyebrow="HELP" title="Frequently asked questions" intro="Short answers about Nova Nesting, NOVA Trame, the free trial and licenses. The guides explain each step in detail." schema={schema}>
      {GROUPS.map(([group, items]) => (
        <section className="article-section" key={group}>
          <div>
            <h2>{group}</h2>
            {items.map(([q, a]) => <div key={q} style={{ marginTop: 18 }}><h3 style={{ margin: "0 0 6px", fontSize: 18 }}>{q}</h3><p style={{ margin: 0 }}>{a}</p></div>)}
          </div>
        </section>
      ))}
      <div className="article-bottom"><p>Still stuck? Email support@ainovanesting.pro.</p><a className="button dark" href="/support">Visit support</a></div>
    </ContentPage>
  );
}
