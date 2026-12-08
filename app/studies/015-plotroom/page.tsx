import type { Metadata } from "next";
import Plotroom from "./Plotroom";

const title = "Plotroom — CSV chart studio";
const description = "Turn CSV data into a bar chart, stacked bar chart, or Sankey diagram. Map fields, preview the result, and export an editable SVG.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/studies/015-plotroom" },
  openGraph: { title, description, images: ["/previews/plotroom.webp"] },
};

export default function Page() {
  return <Plotroom />;
}
