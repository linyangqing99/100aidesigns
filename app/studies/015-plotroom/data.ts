import Papa from "papaparse";

export const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_ROWS = 20_000;
const MAX_COLUMNS = 64;
const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

export type DataTable = {
  name: string;
  headers: string[];
  rows: string[][];
  numericColumns: string[];
};

export type ChartType = "bar" | "stacked" | "sankey";
export type Mapping = { category: string; series: string; value: string };

export const sampleName = "Studio projects.csv";
export const sampleTitle = "From brief to release";
export const sampleCsv = `Source,Target,Projects
Design briefs,Research,22
Design briefs,Design,36
Product requests,Research,24
Product requests,Build,39
Experiments,Design,18
Experiments,Build,19
Research,Released,28
Research,On hold,18
Design,Released,40
Design,On hold,9
Design,Archived,5
Build,Released,41
Build,On hold,10
Build,Archived,7`;

function readNumber(value: string) {
  return numberPattern.test(value) ? Number(value) : NaN;
}

export function parseTable(csv: string, name: string): DataTable {
  if (!csv.trim()) throw new Error("Paste or choose a CSV with a header row and at least one data row.");
  if (csv.length > MAX_FILE_BYTES) throw new Error("Choose a CSV under 4 MB.");

  const result = Papa.parse<string[]>(csv, {
    skipEmptyLines: "greedy",
    delimitersToGuess: [",", "\t", ";"],
    preview: MAX_ROWS + 2,
  });
  if (result.errors.length) {
    const error = result.errors[0];
    if (error.code === "UndetectableDelimiter") {
      throw new Error("Use a comma, tab, or semicolon between columns. Check that every row has the same number of fields.");
    }
    throw new Error(`Record ${(error.row ?? 0) + 1}: ${error.message}`);
  }

  const [rawHeaders, ...rawRows] = result.data;
  const headers = rawHeaders?.map((value) => value.trim()) ?? [];
  if (headers.length < 2 || headers.length > MAX_COLUMNS) throw new Error("Use between 2 and 64 columns.");
  if (headers.some((value) => !value)) throw new Error("Give every column a name in the first row.");
  if (new Set(headers).size !== headers.length) throw new Error("Use a unique name for each column.");
  if (!rawRows.length) throw new Error("Add at least one data row below the header.");
  if (rawRows.length > MAX_ROWS) throw new Error("Use no more than 20,000 data rows.");

  const rows = rawRows.map((row, index) => {
    if (row.length !== headers.length) {
      throw new Error(`Record ${index + 2} has ${row.length} fields, but the header has ${headers.length}.`);
    }
    return row.map((value) => value.trim());
  });

  const numericColumns = headers.filter((_, index) => {
    let hasNumber = false;
    for (const row of rows) {
      if (row[index] === "") continue;
      if (!Number.isFinite(readNumber(row[index]))) return false;
      hasNumber = true;
    }
    return hasNumber;
  });

  return { name, headers, rows, numericColumns };
}

export function suggestMapping(table: DataTable, type: ChartType): Mapping {
  const measure = table.numericColumns[0] ?? "";
  const dimensions = table.headers.filter((name) => !table.numericColumns.includes(name));
  const columns = dimensions.length ? dimensions : table.headers.filter((name) => name !== measure);
  const category = type === "sankey"
    ? columns.find((name) => /^(source|from|origin)$/i.test(name)) ?? columns[0] ?? ""
    : columns[0] ?? "";
  const remaining = table.headers.filter((name) => name !== category && name !== measure);
  const series = type === "sankey"
    ? remaining.find((name) => /^(target|to|destination)$/i.test(name)) ?? remaining[0] ?? ""
    : remaining[0] ?? "";
  return { category, series, value: measure };
}

export type BarData = { kind: "bars"; groups: Map<string, Map<string, number>>; series: string[]; used: number };
export type Flow = { source: string; target: string; value: number };
export type FlowData = { kind: "flows"; flows: Flow[]; nodes: string[]; used: number };
export type ChartData = BarData | FlowData;

function addValue(left: number, right: number) {
  const total = left + right;
  if (!Number.isFinite(total)) throw new Error("The aggregated values are too large. Scale the value column before importing.");
  return total;
}

export function makeChartData(table: DataTable, type: ChartType, mapping: Mapping): ChartData {
  const grouped = type !== "bar";
  const categoryIndex = table.headers.indexOf(mapping.category);
  const valueIndex = table.headers.indexOf(mapping.value);
  const seriesIndex = table.headers.indexOf(mapping.series);

  if (categoryIndex < 0 || valueIndex < 0 || (grouped && seriesIndex < 0)) {
    throw new Error(type === "sankey"
      ? "Map a source, a target, and a numeric weight."
      : grouped ? "Map a category, a stack, and a numeric value." : "Map a category and a numeric value.");
  }
  if (grouped && categoryIndex === seriesIndex) throw new Error("Choose two different fields for these dimensions.");
  if (!table.numericColumns.includes(mapping.value)) throw new Error("Use a numeric column for the value.");

  const groups = new Map<string, Map<string, number>>();
  const allSeries = new Set<string>();
  let used = 0;
  for (const row of table.rows) {
    const category = row[categoryIndex];
    const series = grouped ? row[seriesIndex] : "";
    const weight = readNumber(row[valueIndex]);
    if (!category || (grouped && !series) || !Number.isFinite(weight)) continue;
    if (type === "sankey") {
      if (weight < 0) throw new Error("Sankey weights must be zero or positive.");
      if (weight === 0) continue;
      if (category === series) throw new Error(`“${category}” flows back to itself. Use distinct names for each stage.`);
    }

    if (!groups.has(category)) groups.set(category, new Map());
    const totals = groups.get(category)!;
    totals.set(series, addValue(totals.get(series) ?? 0, weight));
    allSeries.add(series);
    used += 1;
  }

  if (used === 0) throw new Error(type === "sankey" ? "No complete rows have a positive weight." : "No complete rows match the selected fields.");
  if (type !== "sankey") {
    if (groups.size > 100 || allSeries.size > 9) throw new Error("Use up to 100 categories and 9 stack groups. Summarize the source data to reduce detail.");
    for (const series of groups.values()) {
      let positive = 0;
      let negative = 0;
      for (const value of series.values()) {
        if (value < 0) negative = addValue(negative, value);
        else positive = addValue(positive, value);
      }
    }
    return { kind: "bars", groups, series: [...allSeries], used };
  }

  const nodes = [...new Set([...groups.keys(), ...allSeries])];
  const flows = [...groups].flatMap(([source, targets]) => [...targets].map(([target, value]) => ({ source, target, value })));
  if (nodes.length > 70 || flows.length > 250) throw new Error("Use up to 70 nodes and 250 connections. Combine similar steps to reduce detail.");
  let total = 0;
  for (const flow of flows) total = addValue(total, flow.value);
  return { kind: "flows", flows, nodes, used };
}
