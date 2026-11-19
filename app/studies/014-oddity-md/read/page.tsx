import type { Metadata } from "next";

import { NotebookText } from "../NotebookText";
import { studyPath } from "../notebook";
import styles from "../oddity.module.css";

export const metadata: Metadata = {
  title: "ODDITY.md — Plain text",
  description: "The complete ODDITY.md notebook in plain text.",
  alternates: { canonical: `${studyPath}/read` },
};

export default function OddityTextPage() {
  return (
    <main className={styles.readerPage}>
      <div className={styles.readerBar}>
        <a href={studyPath}>← Illustrations</a>
        <a href={`${studyPath}/download`} download="ODDITY.md">Download ↓</a>
      </div>
      <NotebookText headingId="oddity-text-title" />
    </main>
  );
}
