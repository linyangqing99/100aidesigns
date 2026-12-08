"use client";

import {
  ArrowDown, ArrowUpRight, ChartBar, ChartBarHorizontal, Check, FileCsv,
  FlowArrow, GridFour, MagnifyingGlassMinus, MagnifyingGlassPlus, Plus, UploadSimple, X,
} from "@phosphor-icons/react";
import { useMemo, useRef, useState } from "react";
import { Chart, layoutChart, palettes, type Palette } from "./Chart";
import {
  MAX_FILE_BYTES, makeChartData, parseTable, sampleCsv, sampleName, sampleTitle, suggestMapping,
  type ChartType, type Mapping,
} from "./data";
import styles from "./plotroom.module.css";

const casePath = "/designs/015-plotroom";
const columnDragType = "application/x-plotroom-column";
const chartTypes = {
  bar: { label: "Bar chart", icon: ChartBarHorizontal },
  stacked: { label: "Stacked bar", icon: ChartBar },
  sankey: { label: "Sankey", icon: FlowArrow },
} as const;
const initialTable = parseTable(sampleCsv, sampleName);
const format = new Intl.NumberFormat("en-US");
const chartKeys = Object.keys(chartTypes) as ChartType[];
const paletteKeys = Object.keys(palettes) as Palette[];

function describeError(error: unknown) {
  return error instanceof Error ? error.message : "The data could not be read.";
}

function MappingField({ name, value, columns, onChange, dragColumn }: {
  name: string;
  value: string;
  columns: string[];
  onChange: (value: string) => void;
  dragColumn: string;
}) {
  return <label
    className={styles.field}
    data-drop-ready={dragColumn && columns.includes(dragColumn) ? "" : undefined}
    onDragOver={(event) => {
      if (dragColumn && columns.includes(dragColumn)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    }}
    onDrop={(event) => {
      event.preventDefault();
      const dropped = event.dataTransfer.getData(columnDragType);
      if (columns.includes(dropped)) onChange(dropped);
    }}
  >
    <span>{name}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">Choose a column</option>
      {columns.map((column) => <option key={column} value={column}>{column}</option>)}
    </select>
  </label>;
}

export default function Plotroom() {
  const [table, setTable] = useState(initialTable);
  const [source, setSource] = useState(sampleCsv);
  const [example, setExample] = useState(true);
  const [type, setType] = useState<ChartType>("sankey");
  const [mapping, setMapping] = useState(() => suggestMapping(initialTable, "sankey"));
  const [title, setTitle] = useState(sampleTitle);
  const [palette, setPalette] = useState<Palette>("Blueprint");
  const [zoomed, setZoomed] = useState(false);
  const [dragColumn, setDragColumn] = useState("");
  const [modalView, setModalView] = useState<"paste" | "table">("paste");
  const [draft, setDraft] = useState("");
  const [draftName, setDraftName] = useState("Pasted data.csv");
  const [importError, setImportError] = useState("");
  const [readingFile, setReadingFile] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const fileRead = useRef(0);
  const chartSvg = useRef<SVGSVGElement>(null);

  const result = useMemo(() => {
    try {
      return { chart: layoutChart(makeChartData(table, type, mapping)), error: "" };
    } catch (error) {
      return { chart: null, error: describeError(error) };
    }
  }, [table, type, mapping]);

  const chartTitle = title.trim() || chartTypes[type].label;
  const showSeries = type !== "bar";

  function changeChart(next: ChartType) {
    if (next === type) return;
    setType(next);
    setMapping(suggestMapping(table, next));
    setExportStatus("");
  }

  function setField(key: keyof Mapping, value: string) {
    setMapping((previous) => ({ ...previous, [key]: value }));
    setExportStatus("");
  }

  function openData(view: "paste" | "table") {
    setModalView(view);
    setImportError("");
    setDraft(view === "table" ? source : "");
    setDraftName(view === "table" ? table.name : "Pasted data.csv");
    dialog.current?.showModal();
  }

  function handleDialogClose() {
    fileRead.current += 1;
    setReadingFile(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function loadFile(file: File) {
    const request = ++fileRead.current;
    setImportError("");
    if (file.size > MAX_FILE_BYTES) {
      setReadingFile(false);
      setImportError("Choose a file under 4 MB.");
      return;
    }
    setReadingFile(true);
    try {
      const text = await file.text();
      if (fileRead.current !== request) return;
      setDraft(text);
      setDraftName(file.name);
      setModalView("paste");
    } catch {
      if (fileRead.current === request) setImportError("This file could not be opened. Try another CSV.");
    } finally {
      if (fileRead.current === request) setReadingFile(false);
    }
  }

  function applyTable(text: string, name: string, isSample: boolean) {
    try {
      const next = parseTable(text, name);
      const nextType = isSample ? "sankey" : next.headers.length < 3 ? "bar" : type;
      setTable(next);
      setSource(text);
      setExample(isSample);
      setType(nextType);
      setMapping(suggestMapping(next, nextType));
      setTitle(isSample ? sampleTitle : name.replace(/\.(?:csv|tsv|txt)$/i, "").slice(0, 60));
      setExportStatus("");
      dialog.current?.close();
    } catch (error) {
      setImportError(describeError(error));
    }
  }

  function exportSvg() {
    const svg = chartSvg.current;
    if (!svg || !result.chart) return;
    const text = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    const filename = chartTitle.replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-|-$/g, "").toLowerCase() || "plotroom-chart";
    link.download = filename + ".svg";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus("SVG exported");
  }

  return <div className={styles.frame}>
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <a className={styles.wordmark} href="/studies/015-plotroom" aria-label="Plotroom home">
          <span className={styles.mark} aria-hidden="true"><i /><i /><i /></span>
          Plotroom
        </a>
        <a className={styles.caseLink} href={casePath}>100 AI Designs <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </header>

    <main className={styles.workbench}>
      <div className={styles.heading}>
        <div>
          <h1>Chart studio</h1>
          <p>Make an editable chart from your tabular data.</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => openData("paste")}>
            <Plus size={18} aria-hidden="true" /> Import data
          </button>
          <button type="button" className={styles.primary} onClick={exportSvg} disabled={!result.chart}>
            <ArrowDown size={18} aria-hidden="true" /> Export SVG
          </button>
        </div>
      </div>

      <section className={styles.dataStrip} aria-label="Data source">
        <div className={styles.fileGlyph}><FileCsv size={23} weight="duotone" aria-hidden="true" /></div>
        <div className={styles.fileInfo}>
          <strong>{table.name}</strong>
          <span>{format.format(table.rows.length)} rows · {table.headers.length} columns{example ? " · Example data" : ""}</span>
        </div>
        <button className={styles.textButton} type="button" onClick={() => openData("table")}>
          <GridFour size={17} aria-hidden="true" /> View data
        </button>
      </section>

      <div className={styles.workspace}>
        <aside className={styles.controls} aria-label="Chart settings">
          <section className={styles.controlSection}>
            <h2>Chart type</h2>
            <div className={styles.chartType} aria-label="Choose a chart type">
              {chartKeys.map((chart) => {
                const { icon: Icon, label } = chartTypes[chart];
                return <button type="button" key={chart} aria-pressed={type === chart} onClick={() => changeChart(chart)}>
                  <Icon size={19} weight="duotone" aria-hidden="true" />
                  <span>{label}</span>
                </button>;
              })}
            </div>
          </section>

          <section className={styles.controlSection}>
            <h2>Field mapping</h2>
            <div className={styles.chips} aria-label="Available columns">
              {table.headers.map((field) => <span
                key={field}
                className={styles.columnChip}
                draggable
                title={field + " · Drag to a mapping field"}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "copy";
                  event.dataTransfer.setData(columnDragType, field);
                  setDragColumn(field);
                }}
                onDragEnd={() => setDragColumn("")}
              >
                <i aria-hidden="true">{table.numericColumns.includes(field) ? "#" : "Aa"}</i>
                {field}
              </span>)}
            </div>
            <div className={styles.mapping}>
              <MappingField name={type === "sankey" ? "Source" : "Category"} value={mapping.category} columns={table.headers} onChange={(value) => setField("category", value)} dragColumn={dragColumn} />
              {showSeries && <MappingField name={type === "sankey" ? "Target" : "Stack"} value={mapping.series} columns={table.headers} onChange={(value) => setField("series", value)} dragColumn={dragColumn} />}
              <MappingField name={type === "sankey" ? "Weight" : "Value"} value={mapping.value} columns={table.numericColumns} onChange={(value) => setField("value", value)} dragColumn={dragColumn} />
            </div>
          </section>

          <section className={styles.controlSection}>
            <h2>Appearance</h2>
            <label className={styles.field}>
              <span>Title</span>
              <input value={title} onChange={(event) => { setTitle(event.target.value); setExportStatus(""); }} maxLength={60} placeholder={chartTypes[type].label} />
            </label>
            <div className={styles.paletteChoices} aria-label="Color palette">
              {paletteKeys.map((choice) => <button
                type="button"
                key={choice}
                aria-label={choice + " palette"}
                aria-pressed={choice === palette}
                title={choice}
                onClick={() => { setPalette(choice); setExportStatus(""); }}
              >
                {palettes[choice].slice(0, 3).map((color) => <i key={color} aria-hidden="true" style={{ backgroundColor: color }} />)}
              </button>)}
            </div>
          </section>
        </aside>

        <section className={styles.preview} aria-label="Chart preview">
          <div className={styles.previewHeader}>
            <h2>Preview</h2>
            <button
              className={styles.zoomButton}
              type="button"
              onClick={() => setZoomed(!zoomed)}
              disabled={!result.chart}
            >
              {zoomed ? <MagnifyingGlassMinus size={16} aria-hidden="true" /> : <MagnifyingGlassPlus size={16} aria-hidden="true" />}
              {zoomed ? "Fit chart" : "Zoom in"}
            </button>
          </div>
          <div className={styles.canvas} data-zoomed={zoomed ? "" : undefined} tabIndex={zoomed && result.chart ? 0 : undefined} role={zoomed ? "region" : undefined} aria-label={zoomed ? "Scrollable chart" : undefined}>
            {result.chart
              ? <div className={styles.chartPaper}>
                <Chart data={result.chart} palette={palette} title={chartTitle} valueLabel={mapping.value} kindLabel={chartTypes[type].label} svgRef={chartSvg} />
              </div>
              : <div className={styles.empty} role="status">
                <ChartBar size={38} weight="duotone" aria-hidden="true" />
                <h3>Adjust the field mapping</h3>
                <p>{result.error}</p>
              </div>}
          </div>
          <div className={styles.previewFooter}>
            <span>{result.chart ? `${format.format(result.chart.used)} of ${format.format(table.rows.length)} rows used` : "Chart unavailable"}</span>
            <span role="status">{exportStatus ? <><Check size={15} aria-hidden="true" /> {exportStatus}</> : "Data processed in your browser"}</span>
          </div>
        </section>
      </div>
    </main>

    <dialog className={styles.dialog} ref={dialog} aria-labelledby="plotroom-data-title" onClose={handleDialogClose}>
      <div className={styles.dialogHeader}>
        <h2 id="plotroom-data-title">{modalView === "table" ? "Data preview" : "Import data"}</h2>
        <button type="button" className={styles.iconButton} aria-label="Close data dialog" onClick={() => dialog.current?.close()}><X size={22} /></button>
      </div>
      {modalView === "table" ? <>
        <div className={styles.tableView}>
          <table>
            <thead><tr>{table.headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>{table.rows.slice(0, 100).map((row, index) =>
              <tr key={index}>{row.map((cell, column) => <td key={column}>{cell || "—"}</td>)}</tr>
            )}</tbody>
          </table>
        </div>
        <div className={styles.dialogFooter}>
          <span>{format.format(Math.min(table.rows.length, 100))} of {format.format(table.rows.length)} rows shown</span>
          <button className={styles.secondary} type="button" onClick={() => setModalView("paste")}>Edit CSV</button>
        </div>
      </> : <form onSubmit={(event) => { event.preventDefault(); applyTable(draft, draftName, false); }}>
        <div className={styles.importBody}>
          <div className={styles.importHeading}>
            <label htmlFor="plotroom-csv">Paste CSV or TSV</label>
            <button type="button" className={styles.secondary} disabled={readingFile} onClick={() => fileInput.current?.click()}>
              <UploadSimple size={17} aria-hidden="true" /> {readingFile ? "Reading file…" : "Choose file"}
            </button>
            <input hidden ref={fileInput} type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain" aria-label="Choose CSV or TSV file" onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void loadFile(file);
            }} />
          </div>
          <textarea id="plotroom-csv" value={draft} onChange={(event) => { setDraft(event.target.value); setImportError(""); }} placeholder={"Source,Target,Projects\nDesign,Build,12\nBuild,Released,8"} spellCheck={false} />
          <p>Include column names in the first row. Files up to 4 MB.</p>
          {importError && <p className={styles.error} role="alert">{importError}</p>}
        </div>
        <div className={styles.dialogFooter}>
          <button className={styles.textButton} type="button" onClick={() => applyTable(sampleCsv, sampleName, true)}>Use example data</button>
          <button className={styles.primary} type="submit" disabled={readingFile}>Load data</button>
        </div>
      </form>}
    </dialog>
  </div>;
}
