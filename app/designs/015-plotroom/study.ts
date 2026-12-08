export const livePath = "/studies/015-plotroom";
export const preview = "/previews/plotroom.webp";
export const source = "https://app.rawgraphs.io/";
export const description = "Import a table, map columns to three chart types, and download an editable SVG from the same workspace.";

export const prompt = `Build a chart studio for turning local CSV or TSV data into an editable vector chart. Give it three chart types: bar, stacked bar, and Sankey. Start with clearly labeled example data that works with all three.

Let users paste text, choose a local file, inspect the parsed rows, and replace the dataset without losing the current chart when import fails. Give each chart type named field roles and suggest reasonable initial mappings. Support both drag and keyboard selection. Aggregate duplicate combinations. Show how many rows contribute to the current result.

Use a compact control panel and a larger chart preview on desktop. Keep mapping, palette, and title changes visible in the chart immediately. Bring a scaled preview near the top on narrow screens and contain any horizontal scrolling inside the chart.

Render accessible SVG and export the same chart with its title, labels, and colors. Treat malformed CSV, missing columns, signed values, and cyclic flows as distinct cases. Keep the data in the browser.`;
