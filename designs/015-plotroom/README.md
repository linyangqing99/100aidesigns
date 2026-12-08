# Plotroom

A browser chart studio inspired by [RAWGraphs](https://app.rawgraphs.io/). It covers the data import, chart selection, mapping, preview, and export workflow with an original interface and example dataset.

- Study page: `/designs/015-plotroom`
- Live app: `/studies/015-plotroom`
- Implementation: `app/studies/015-plotroom`
- Prompt and study metadata: `app/designs/015-plotroom/study.ts`

Plotroom uses Papa Parse to read delimited text and d3-sankey to lay out directed flows. The bar charts support signed values, and the Sankey reports cyclic flows as a data issue. SVG exports contain the chart title, marks, labels, and color attributes. Parsed data stays in the active browser tab.
