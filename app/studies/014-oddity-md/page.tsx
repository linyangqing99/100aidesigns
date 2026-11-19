import type { Metadata } from "next";
import { OddityExperience } from "./OddityExperience";
import { artPath, studyPath } from "./notebook";

export const metadata: Metadata = {
  title: "ODDITY.md — A notebook for small experiments",
  description: "An illustrated notebook for the ideas that keep interrupting, told in ten experiments.",
  alternates: { canonical: studyPath },
  openGraph: {
    title: "ODDITY.md — A notebook for small experiments",
    description: "An illustrated notebook for the ideas that keep interrupting, told in ten experiments.",
    url: studyPath,
    images: [{ url: `${artPath}/hero.webp`, alt: "The illustrated ODDITY.md studio" }],
  },
};

export default function OddityStudyPage() {
  return <OddityExperience />;
}
