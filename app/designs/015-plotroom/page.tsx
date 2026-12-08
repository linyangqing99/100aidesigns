import type { Metadata } from "next";
import { EvidenceSection, ProductModelSection, SourcePromptSection, UseCaseSection } from "../../../components/CaseStudySections";
import { DetailFooter, DetailHeader, SectionLabel, SiteFooter, SiteHeader } from "../../../components/SiteChrome";
import { description, livePath, preview, prompt, source } from "./study";
import styles from "./page.module.css";

const casePath = "/designs/015-plotroom";
const previewAlt = "Plotroom chart studio with a Sankey diagram and field mapping controls";

export const metadata: Metadata = {
  title: "015 Plotroom | 100 AI Designs",
  description,
  alternates: { canonical: casePath },
  openGraph: {
    title: "Plotroom | 100 AI Designs",
    description,
    url: casePath,
    images: [{ url: preview, width: 1440, height: 900, alt: previewAlt }],
  },
  twitter: { card: "summary_large_image", images: [preview] },
};

const styleNotes = [
  { label: "LAYOUT", title: "Keep the result in view", text: "Put field mapping next to the chart on wide screens. Give the chart its own scroll area on small screens." },
  { label: "INPUT", title: "Keep the table inspectable", text: "Show the filename and dimensions before the controls. Make the rows and original CSV available from the same place." },
  { label: "MAPPING", title: "Name fields by their role", text: "The Sankey controls ask for Source, Target, and Weight. The bar charts ask for categories, values, and an optional grouping on the stacked variant." },
  { label: "OUTPUT", title: "Export what appears on screen", text: "Use SVG for the preview and serialize the same shapes and labels into a file a designer can keep editing." },
];

export default function PlotroomDetail() {
  return <>
    <SiteHeader context="detail" />
    <main className="detail-page">
      <DetailHeader designId="015" liveUrl={livePath} />
      <section className="detail-hero">
        <div className="detail-title">
          <p>DATA VISUALIZATION STUDY</p>
          <h1>Plotroom<br /><em>From rows to charts.</em></h1>
          <p>{description}</p>
        </div>
        <a className={styles.showcase} href={livePath} aria-label="Open Plotroom, the live chart studio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={previewAlt} width="1440" height="900" fetchPriority="high" />
          <span><b>PLOTROOM · CASE 015</b><b>OPEN CHART STUDIO ↗</b></span>
        </a>
      </section>
      <ProductModelSection
        problem="Spreadsheet rows need different visual encodings for comparisons, composition, and flows."
        promise="Let the user try a chart type and see how their own columns shape the result."
        outcome="A locally generated chart that is ready to edit in a vector graphics tool."
        loop={[
          { label: "LOAD", title: "Bring a table", description: "Paste CSV or TSV, choose a local file, or start with the example data." },
          { label: "MAP", title: "Assign each column", description: "Choose a chart type and connect source columns to its specific fields." },
          { label: "PREVIEW", title: "Check the result", description: "See the chart update when the mapping, color palette, or title changes." },
          { label: "EXPORT", title: "Keep the finished chart", description: "Download an SVG with editable shapes and labels." },
        ]}
      />
      <section className="dna-section">
        <SectionLabel index="02" title="STYLE DNA" meta="VISUAL + BEHAVIORAL RULES" />
        <div className="dna-grid">{styleNotes.map(({ label, title, text }) => (
          <article key={label}><small>{label}</small><h3>{title}</h3><p>{text}</p></article>
        ))}</div>
      </section>
      <SourcePromptSection
        title={<>From spreadsheet<br /><em>to vector graphic.</em></>}
        description="RAWGraphs supplied the workflow reference. Plotroom applies it to three chart types in a single workspace."
        source={{
          kind: "OPEN-SOURCE PRODUCT",
          title: "RAWGraphs",
          attribution: "DensityDesign Research Lab · Calibro · INMAGIK",
          attributionUrl: source,
          description: "RAWGraphs guides designers from importing tabular data through chart selection, mapping, customization, and export.",
          content: "Study the sequence of loading a table, choosing a chart, mapping its columns, and editing the output. Use the same input table to compare ordinary bars, stacked bars, and a Sankey diagram. Preserve the link between the preview and the exported SVG.",
          facts: ["Browser-based data import", "Chart-specific column roles", "Editable SVG output"],
          copyLabel: "COPY REFERENCE NOTES",
        }}
        prompt={prompt}
        promptStatus={{ version: "DOCUMENTED V1.0", state: "BLIND REPRODUCTION PENDING", note: "Independently reproducing the study from this prompt remains a separate test." }}
        transformations={[
          { label: "FOCUSED", title: "Three ways to read one table", description: "Keep bar, stacked bar, and Sankey layouts available for the same data." },
          { label: "CONNECTED", title: "Mapping beside the preview", description: "The chart responds as the user changes a field. Data problems show up near the preview." },
          { label: "EXPORTED", title: "A file ready for editing", description: "SVG preserves vectors, type, and color. Every change is computed in the browser." },
        ]}
      />
      <UseCaseSection useCases={["Quick visual comparisons", "Composition by category", "Directed process and stage flows", "Editable graphics for reports or articles"]} avoidCases={["Live operational dashboards", "Large graph exploration", "Statistical analysis and inference"]} />
      <EvidenceSection
        validation={[
          { label: "DATA INPUT", value: "PASTE · LOCAL FILE · PREVIEW", state: "passed" },
          { label: "CHART TYPES", value: "BAR · STACKED BAR · SANKEY", state: "passed" },
          { label: "EXPORT", value: "EDITABLE SVG", state: "passed" },
          { label: "BLIND PROMPT TEST", value: "PENDING", state: "pending" },
        ]}
        sourceNote={<>Independent workflow study based on <a href={source}>RAWGraphs ↗</a>. The interface and example dataset were created for 100 AI Designs.</>}
        reuseBoundary="Reuse the input-to-export sequence and the chart-specific field mapping pattern. Treat the included rows as example data."
      />
      <DetailFooter designId="015" nextLabel="BACK TO THE LIBRARY →" nextHref="/#explore" />
    </main>
    <SiteFooter progressText="015 / 100 · OPEN DESIGN LAB · 2026" />
  </>;
}
