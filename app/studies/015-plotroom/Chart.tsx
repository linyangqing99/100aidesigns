import { sankey, sankeyLinkHorizontal } from "d3-sankey";
import type { Ref } from "react";
import type { BarData, ChartData, FlowData } from "./data";
import styles from "./plotroom.module.css";

export const palettes = {
  "Blueprint": ["#3158da", "#128f8a", "#7c5ace", "#d66d45", "#ad5292", "#498550", "#5e85c4", "#aa6932", "#5a677f"],
  "Orchard": ["#287b5e", "#cf7a32", "#579b60", "#a44547", "#5f69a1", "#bd9460", "#3b879c", "#9b5387", "#516659"],
  "Afterglow": ["#7546b6", "#c84764", "#c67e1f", "#406fca", "#42827a", "#956388", "#a15039", "#718247", "#565c86"],
} as const;

export type Palette = keyof typeof palettes;
const amount = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 6 });
const axis = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 });
const width = 880;
const ink = "#1c2540";
const muted = "#526078";

function trimLabel(s: string, max: number) {
  let size = 0;
  let label = "";
  for (const char of s) {
    size += char.codePointAt(0)! >= 0x2e80 ? 1.7 : 1;
    if (size > max) return label + "…";
    label += char;
  }
  return label;
}

function flowLayout(data: FlowData) {
  const maxValue = Math.max(...data.flows.map((flow) => flow.value));
  const height = Math.max(423, data.nodes.length * 15 + 115);
  const engine = sankey<{ label: string }, { weight: number }>()
    .nodeId((node) => node.label)
    .nodeWidth(15)
    .nodePadding(19)
    .extent([[46, 111], [width - 46, height - 61]]);
  try {
    const graph = engine({
      nodes: data.nodes.map((label) => ({ label })),
      links: data.flows.map(({ source, target, value }) => ({
        source,
        target,
        value: Math.max(value / maxValue, Number.EPSILON),
        weight: value,
      })),
    });
    return { height, graph };
  } catch (error) {
    if (error instanceof Error && error.message === "circular link") {
      throw new Error("These connections form a loop. A Sankey diagram needs flows that move forward through distinct stages.");
    }
    throw error;
  }
}

export function layoutChart(data: ChartData) {
  if (data.kind === "flows") {
    return { ...data, ...flowLayout(data) };
  }
  return data;
}
export type ChartLayout = ReturnType<typeof layoutChart>;

function chartHeader(title: string, subtitle: string) {
  const textSize = Math.min(25, (width - 84) / Array.from(title).length);
  return <g>
    <text x="42" y="47" fill={ink} fontSize={textSize} fontWeight="700">{title}</text>
    <text x="42" y="71" fill={muted} fontSize="13">{subtitle}</text>
  </g>;
}

function SankeyChart({ data, colors, title, valueLabel }: {
  data: Extract<ChartLayout, { kind: "flows" }>;
  colors: readonly string[];
  title: string;
  valueLabel: string;
}) {
  const { graph } = data;
  const colorByNode = new Map(data.nodes.map((node, index) => [node, colors[index % colors.length]]));
  const path = sankeyLinkHorizontal<{ label: string }, { weight: number }>();
  const depths = [...new Set(graph.nodes.map((node) => node.x0!))];
  return <>
    {chartHeader(title, `Ribbon width represents ${trimLabel(valueLabel, 60).toLowerCase()}`)}
    {depths.map((x) => <line key={x} x1={x + 7.5} x2={x + 7.5} y1="94" y2={data.height - 44} stroke="#e8edf7" strokeWidth="1" strokeDasharray="3 5" />)}
    <g fill="none">
      {graph.links.map((link, index) => {
        const source = graph.nodes[data.nodes.indexOf(data.flows[index].source)];
        const { target } = data.flows[index];
        return <path
          key={index}
          className={styles.ribbon}
          d={path(link) ?? undefined}
          stroke={colorByNode.get(source.label)}
          strokeWidth={link.width}
          strokeOpacity=".40"
        >
          <title>{`${source.label} → ${target} · ${amount.format(link.weight)} ${valueLabel}`}</title>
        </path>;
      })}
    </g>
    {graph.nodes.map((node) => {
      const x = node.x0!;
      const y = node.y0!;
      const h = node.y1! - y;
      const isLast = x > width * .67;
      const isFirst = x < width * .27;
      const label = trimLabel(node.label, 24);
      return <g key={node.label}>
        <rect x={x} y={y} width="15" height={Math.max(1, h)} rx="2" fill={colorByNode.get(node.label)}>
          <title>{node.label}</title>
        </rect>
        <text
          x={isLast ? x - 9 : isFirst ? x + 24 : x + 7.5}
          y={isFirst || isLast ? y + h / 2 + 4 : y - 8}
          textAnchor={isLast ? "end" : isFirst ? "start" : "middle"}
          fill={ink}
          stroke="#fff"
          strokeWidth="3.5"
          paintOrder="stroke"
          strokeLinejoin="round"
          fontSize="13"
          fontWeight="620"
        >{label}</text>
      </g>;
    })}
    <text x="42" y={data.height - 23} fill={muted} fontSize="12">
      {`${data.flows.length} connections · ${data.nodes.length} nodes`}
    </text>
  </>;
}

function barExtents(groups: BarData["groups"]) {
  let low = 0;
  let high = 0;
  for (const values of groups.values()) {
    let positive = 0;
    let negative = 0;
    for (const value of values.values()) {
      if (value >= 0) positive += value;
      else negative += value;
    }
    low = Math.min(low, negative);
    high = Math.max(high, positive);
  }
  const unit = Math.max(Math.abs(low), high) || 1;
  const min = low / unit;
  const max = high / unit || (min === 0 ? 1 : 0);
  const axisStep = (max - min) / 5;
  const markers = Array.from({ length: 6 }, (_, i) => min + axisStep * i);
  return { min, max, unit, markers };
}

function BarsChart({ data, colors, title, valueLabel, kindLabel, height }: {
  data: BarData;
  colors: readonly string[];
  title: string;
  valueLabel: string;
  kindLabel: string;
  height: number;
}) {
  const { min, max, unit, markers } = barExtents(data.groups);
  const left = 188;
  const right = width - 52;
  const top = 106;
  const end = top + data.groups.size * 36;
  const x = (normalized: number) => left + (normalized - min) / (max - min) * (right - left);
  const colorBySeries = new Map(data.series.map((serie, index) => [serie, colors[index % colors.length]]));

  return <>
    {chartHeader(title, `${kindLabel} · ${trimLabel(valueLabel, 65)}`)}
    {markers.map((marker, index) => <g key={index}>
      <line x1={x(marker)} x2={x(marker)} y1={top - 9} y2={end} stroke="#e4e9f1" />
      <text x={x(marker)} y={end + 21} textAnchor="middle" fill={muted} fontSize="12">{axis.format(marker * unit)}</text>
    </g>)}
    <line x1={x(0)} x2={x(0)} y1={top - 9} y2={end} stroke="#aab5c7" />
    {[...data.groups].map(([label, values], row) => {
      const y = top + row * 36;
      let positive = 0;
      let negative = 0;
      return <g key={label}>
        <text x={left - 14} y={y + 17} textAnchor="end" fill={ink} fontSize="13">
          <title>{label}</title>{trimLabel(label, 22)}
        </text>
        {data.series.map((serie) => {
          const value = values.get(serie) ?? 0;
          if (!value) return null;
          const start = value < 0 ? negative : positive;
          const finish = start + value / unit;
          if (value < 0) negative = finish;
          else positive = finish;
          const a = x(start);
          const b = x(finish);
          return <rect key={serie} x={Math.min(a, b)} y={y} height="24" width={Math.abs(a - b)} rx={data.series.length === 1 ? 3 : 1} fill={colorBySeries.get(serie)}>
            <title>{`${label}${serie ? ` · ${serie}` : ""} · ${amount.format(value)}`}</title>
          </rect>;
        })}
      </g>;
    })}
    {data.series.length > 1 && data.series.map((serie, i) => {
      const y = height - 19 - Math.floor((data.series.length - 1) / 4) * 23 + Math.floor(i / 4) * 23;
      const x = 42 + (i % 4) * 203;
      return <g key={serie}>
        <rect x={x} y={y - 11} width="11" height="11" rx="2" fill={colorBySeries.get(serie)} />
        <text x={x + 18} y={y - 1} fill={muted} fontSize="12"><title>{serie}</title>{trimLabel(serie, 25)}</text>
      </g>;
    })}
  </>;
}

export function Chart({ data, palette, title, valueLabel, kindLabel, svgRef }: {
  data: ChartLayout;
  palette: Palette;
  title: string;
  valueLabel: string;
  kindLabel: string;
  svgRef: Ref<SVGSVGElement>;
}) {
  const height = data.kind === "flows"
    ? data.height
    : Math.max(423, 148 + data.groups.size * 36 + (data.series.length > 1 ? Math.ceil(data.series.length / 4) * 23 : 0));
  const colors = palettes[palette];
  return <svg
    xmlns="http://www.w3.org/2000/svg"
    aria-label={`${title} · ${kindLabel}`}
    role="img"
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    fontFamily="Arial, Helvetica, sans-serif"
    ref={svgRef}
  >
    <title>{title}</title>
    <rect x="0" y="0" width={width} height={height} fill="#ffffff" />
    {data.kind === "flows"
      ? <SankeyChart data={data} colors={colors} title={title} valueLabel={valueLabel} />
      : <BarsChart data={data} colors={colors} title={title} valueLabel={valueLabel} kindLabel={kindLabel} height={height} />}
  </svg>;
}
