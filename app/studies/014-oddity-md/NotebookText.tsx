import {
  casePath,
  closing,
  coverLines,
  experiments,
  invitation,
  notes,
  opening,
  referenceUrl,
  studyPath,
} from "./notebook";
import styles from "./oddity.module.css";

export function Credits() {
  return (
    <div className={styles.credits}>
      <a href={casePath}>100 AI Designs · Case 014</a>
      <a href={referenceUrl}>Visual inspiration · Briana (Mazzio) May</a>
    </div>
  );
}

export function Wordmark() {
  return <>ODDITY<span className={styles.wordmarkDot}>.</span>md</>;
}

export function NotebookText({ headingId }: { headingId: string }) {
  return (
    <article className={styles.notebookText}>
      <h1 id={headingId}><span aria-hidden="true"># </span><Wordmark /></h1>
      <blockquote>{coverLines.map((line) => <p key={line}>{line}</p>)}</blockquote>
      <h2><span aria-hidden="true">## </span>This notebook</h2>
      {opening.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <h2><span aria-hidden="true">## </span>Small experiments</h2>
      <p>{invitation}</p>
      {experiments.map(({ title, body }, index) => (
        <section key={title}>
          <h3><span aria-hidden="true">### </span>{index + 1}. {title}</h3>
          {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <h2><span aria-hidden="true">## </span>Worktable notes</h2>
      {notes.map(({ title, items }) => (
        <section key={title}>
          <h3><span aria-hidden="true">### </span>{title}</h3>
          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ))}
      <h2><span aria-hidden="true">## </span>Lights out</h2>
      <p>{closing}</p>
      <footer>
        <Credits />
        <a href={`${studyPath}/download`} download="ODDITY.md">Download ODDITY.md</a>
      </footer>
    </article>
  );
}
