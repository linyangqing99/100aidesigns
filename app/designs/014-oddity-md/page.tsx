import type { Metadata } from "next";

import { EvidenceSection, ProductModelSection, SourcePromptSection, UseCaseSection } from "../../../components/CaseStudySections";
import { DetailFooter, DetailHeader, SectionLabel, SiteFooter, SiteHeader } from "../../../components/SiteChrome";
import styles from "./page.module.css";

const sourceUrl = "https://www.human-md.ai/";
const livePath = "/studies/014-oddity-md";
const casePath = "/designs/014-oddity-md";
const preview = "/previews/oddity-study.webp";
const description = "An interactive notebook about making small creative experiments, with scroll-led scenes, hands-free playback, an illustrated index, and a downloadable Markdown edition.";

export const metadata: Metadata = {
  title: "014 ODDITY.md | 100 AI Designs",
  description,
  alternates: { canonical: casePath },
  openGraph: {
    title: "ODDITY.md | 100 AI Designs",
    description,
    url: casePath,
    images: [{ url: preview, width: 1440, height: 810, alt: "ODDITY.md opening scene with a cobalt backdrop, striped figure, and orange lamp" }],
  },
  twitter: { card: "summary_large_image", images: [preview] },
};

const prompt = `Create an interactive notebook called ODDITY.md about small experiments in a creative practice.

Write ten grounded entries around actions a visitor can actually try. Give the notebook an introduction, a closing checklist and a final note. Use the same editorial source for the cinematic beats, index labels and full-text Markdown edition.

Stage each beat in a full-bleed room with a saturated wall and open space for the copy. Separate the opening room from the figure so the title, scenery, and actor can move at different speeds. Reveal part of the cast inside oversized type on cobalt, then cut to the same faces rising behind a table on pink. Give chapter copy three beats with time to read each one. Use short, high-contrast lines that stay readable on a phone.

Implement manual scroll and keyboard progression and a separate Watch mode with enough time to read each beat. Keep a compact HUD with a return-to-start control and the current chapter. Let the illustrated index jump directly to every section. Pause playback behind the index and resume when the visitor returns. Add small tactile interactions to selected chapters, including draggable props and a floor that drops a dancing top when activated. Provide a scrollable Markdown reader, a real file download, and a direct plain-text route.

Keep dialogs keyboard operable, restore focus on dismissal and support reduced motion and small screens. Package compressed artwork and font licenses locally. Credit the reference for its interaction design and write and illustrate the new notebook independently.

Use for authored essays, portfolios with a single narrative, and exhibition stories. Avoid hiding the text behind motion, hijacking focus, triggering sound on load, or using real client claims as decoration.`;

const styleNotes = [
  { label: "STAGE", title: "A room for each idea", text: "Every scene places one prop or figure against a large color field. Leave a quiet part of the frame for the words." },
  { label: "TYPE", title: "The name belongs to the scene", text: "The opening title sits above the set. Small monospaced labels give the journal its file-like rhythm." },
  { label: "MOTION", title: "Use a cut to change the thought", text: "The layered cover gives way to a cast revealed inside giant type. Chapters use distinct changes in camera framing and typography to give each idea a second beat." },
  { label: "INDEX", title: "Make chapters recognizable", text: "Painted backdrops and cream photo cards give the reader a visual memory of each stop. A dot marks the current scene." },
  { label: "READING", title: "Treat the file as a real format", text: "The original prose also lives in a selectable text view and a Markdown file readers can download and keep." },
  { label: "ACCESS", title: "Keep the story within reach", text: "The journal supports keyboard reading, narrow layouts, and a plain-text entry point when reduced motion is preferred." },
];

export default function OddityDetailPage() {
  return <>
    <SiteHeader context="detail" />
    <main className="detail-page">
      <DetailHeader designId="014" liveUrl={livePath} />
      <section className="detail-hero">
        <div className="detail-title">
          <p>INTERACTIVE EDITORIAL STUDY</p>
          <h1>ODDITY.md<br /><em>A notebook for small experiments.</em></h1>
          <p>{description}</p>
        </div>
        <a className={styles.showcase} href={livePath} aria-label="Open the ODDITY.md live experience">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="The ODDITY.md opening scene with cream lettering on a cobalt wall" width="1440" height="810" fetchPriority="high" />
          <span><b>ODDITY.MD · CASE 014</b><b>OPEN LIVE EXPERIENCE ↗</b></span>
        </a>
      </section>
      <ProductModelSection
        problem="A long visual essay needs ways to explore out of order and to read at your own speed."
        promise="Give a small collection of ideas the rhythm of a film and the convenience of an ordinary text file."
        outcome="Ten creative exercises with illustrated scenes, an index and a Markdown edition."
        loop={[
          { label: "ENTER", title: "Open the notebook", description: "Start in a quiet cobalt studio with the name, a few lines of context and a prompt to scroll." },
          { label: "FOLLOW", title: "Move through the rooms", description: "Progress by scrolling or using the keyboard, or turn on Watch to play the sequence." },
          { label: "JUMP", title: "Pick a chapter", description: "Use the illustrated index to return to a scene, open a different entry or switch to the text file." },
          { label: "KEEP", title: "Take the notes with you", description: "Read the Markdown edition on the page or download it for your own notes." },
        ]}
      />
      <section className="dna-section">
        <SectionLabel index="02" title="STYLE DNA" meta="VISUAL + BEHAVIORAL RULES" />
        <div className="dna-grid">{styleNotes.map(({ label, title, text }) => (
          <article key={label}><small>{label}</small><h3>{title}</h3><p>{text}</p></article>
        ))}</div>
      </section>
      <SourcePromptSection
        title={<>A scroll story<br /><em>with a file inside.</em></>}
        description="HUMAN.md supplied the interaction reference. ODDITY.md uses an original theme, new prose, generated artwork, and an independently written implementation."
        source={{
          kind: "PUBLIC EDITORIAL WEBSITE",
          title: "HUMAN.md",
          attribution: "Briana (Mazzio) May · HUMAN.md",
          attributionUrl: sourceUrl,
          description: "A personal manifesto presented as a sequence of surreal scenes with an illustrated chapter index and a plain-text file.",
          content: "SOURCE STUDY\nUse the whole reading journey as the reference: opening room, scroll-led chapters, Watch, illustrated index, chapter jumps, return to opening, and the downloadable Markdown. Give the adaptation a new topic, write the complete text for that topic, and make the artwork for each of its scenes.",
          facts: ["Scroll-led editorial sequence", "Watch playback", "Illustrated chapter navigation", "Markdown reader and download"],
          copyLabel: "COPY REFERENCE NOTES",
        }}
        prompt={prompt}
        promptStatus={{ version: "DOCUMENTED V1.1", state: "BLIND REPRODUCTION PENDING", note: "This prompt describes the implemented study. Independent reproduction remains untested." }}
        transformations={[
          { label: "WRITTEN", title: "A new notebook", description: "The chapter examples move from picking one question to showing a rough draft and keeping the scraps from an experiment." },
          { label: "ILLUSTRATED", title: "A cast that carries across cuts", description: "Generated backdrops and transparent figures let the striped lead change pose. The same four cutouts appear inside the introduction’s letters and at its table." },
          { label: "BUILT", title: "Two ways to read", description: "The same text powers the cinematic experience and the downloadable file." },
        ]}
      />
      <UseCaseSection
        useCases={["Personal essays and short manifestos", "Artist or design process journals", "Exhibition stories with distinct chapters", "Narratives that benefit from an offline edition"]}
        avoidCases={["Dashboards with frequent repeat visits", "Long reference guides that need search", "Time-sensitive tasks with an immediate primary action"]}
      />
      <EvidenceSection
        validation={[
          { label: "SCENES", value: "TEN CHAPTERS · THREE INTERACTIVE SETS", state: "passed" },
          { label: "READING MODES", value: "SCROLL · WATCH · MARKDOWN", state: "passed" },
          { label: "ARTWORK", value: "ORIGINAL GENERATED SCENES", state: "documented" },
          { label: "BLIND PROMPT TEST", value: "PENDING", state: "pending" },
        ]}
        sourceNote={<>Independent design study. Visual and interaction reference by Briana (Mazzio) May. The notebook text, artwork, and implementation were made for 100 AI Designs. <a href={sourceUrl}>HUMAN.md ↗</a></>}
        reuseBoundary="Reuse the prompt, reading controls and layout approach for an essay of your own. Include the accompanying license notices when redistributing the packaged fonts."
      />
      <DetailFooter designId="014" nextLabel="BACK TO THE LIBRARY →" nextHref="/#explore" />
    </main>
    <SiteFooter progressText="014 / 100 · OPEN DESIGN LAB · 2026" />
  </>;
}
