import type { BarDatum } from "../charts/BarChart";
import type { LineSeries } from "../charts/LineChart";
import type { AreaSeries } from "../charts/AreaChart";
import type { PieDatum } from "../charts/PieChart";
import type { RadarAxis, RadarSeries } from "../charts/RadarChart";
import type { RadialBarDatum } from "../charts/RadialBarChart";
import type { ScatterSeries } from "../charts/ScatterChart";
import type { ViolinDatum } from "../charts/ViolinChart";
import type { BoxPlotDatum } from "../charts/BoxPlotChart";
import type { HeatmapCell } from "../charts/HeatmapChart";
import type { RadialRingDatum } from "../charts/RadialChart";
import type { PolarSeries } from "../charts/PolarChart";
import type { FunnelStep } from "../charts/FunnelChart";
import type { BarGaugeDatum } from "../charts/BarGuageChart";

import { getSeededRandom, genStats } from "@visx/mock-data";
import { getRandomNormal } from "@visx/mock-data";

// ────────── shared ──────────
const rng = getSeededRandom(0.42);

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;

// ──────────  BAR  LINE  AREA ──────────
export const barLegend = [
  { id: "revenue", label: "Revenue", color: "var(--primary-500)" },
  { id: "profit", label: "Profit", color: "var(--success-500)" },
];

export const barData: BarDatum[] = weekdays.map((label) => {
  const revenue = Math.round(40 + rng() * 200);
  const profit = Math.round(revenue * (0.15 + rng() * 0.35));
  return { label, values: { revenue, profit } };
});

export const lineSeries: LineSeries[] = [
  {
    id: "revenue",
    label: "Revenue",
    color: "var(--primary-500)",
    data: barData.map((d) => ({ x: d.label, y: d.values.revenue })),
  },
  {
    id: "profit",
    label: "Profit",
    color: "var(--success-500)",
    data: barData.map((d) => ({ x: d.label, y: d.values.profit })),
  },
];

export const areaSeries: AreaSeries[] = lineSeries.map((s) => ({
  id: s.id,
  label: s.label,
  color: s.color,
  data: s.data,
}));

// ──────────  PIE ──────────
export const pieData: PieDatum[] = [
  {
    id: "revenue",
    label: "Revenue",
    value: Math.round(300 + rng() * 600),
    color: "var(--primary-500)",
  },
  {
    id: "profit",
    label: "Profit",
    value: Math.round(100 + rng() * 300),
    color: "var(--success-500)",
  },
  {
    id: "cost",
    label: "Cost",
    value: Math.round(150 + rng() * 500),
    color: "var(--additional-500)",
  },
];

// ──────────  RADAR ──────────

export const radarAxes: RadarAxis[] = [
  { id: "speed", label: "Speed" },
  { id: "quality", label: "Quality" },
  { id: "uptime", label: "Uptime" },
  { id: "cost", label: "Cost" },
  { id: "security", label: "Security" },
];

const randScore = () => Math.round(25 + rng() * 75);

export const radarSeries: RadarSeries[] = [
  {
    id: "current",
    label: "Current",
    color: "var(--primary-500)",
    values: Object.fromEntries(radarAxes.map((a) => [a.id, randScore()])),
  },
  {
    id: "target",
    label: "Target",
    color: "var(--success-500)",
    values: Object.fromEntries(radarAxes.map((a) => [a.id, Math.min(100, randScore() + 10)])),
  },
];

// ──────────  RADIAL BAR ──────────

export const radialBarData: RadialBarDatum[] = barData.map((d, i) => {
  const colors = [
    "var(--primary-500)",
    "var(--info-500)",
    "var(--success-500)",
    "var(--warning-500)",
    "var(--additional-500)",
  ];
  return {
    id: d.label.toLowerCase(),
    label: d.label,
    value: d.values.revenue,
    color: colors[i % colors.length],
  };
});

// ──────────  SCATTER ──────────

export const scatterSeries: ScatterSeries[] = [
  {
    id: "revenue",
    label: "Revenue",
    color: "var(--primary-500)",
    data: barData.map((d, idx) => ({ x: (idx + 1) * 10, y: d.values.revenue, label: d.label })),
  },
  {
    id: "profit",
    label: "Profit",
    color: "var(--success-500)",
    data: barData.map((d, idx) => ({ x: (idx + 1) * 10, y: d.values.profit, label: d.label })),
  },
];

// ──────────  VIOLIN + BOX RAW ──────────

const normal = getRandomNormal.source(getSeededRandom(0.789))(50, 15);

// genStats creates binData + boxPlot stats; we just reuse raw values idea
const stats = genStats(5, normal, () => 10 * rng());

export const violinData: ViolinDatum[] = stats.slice(0, 3).map((s, i) => ({
  label: `Group ${i + 1}`,
  values: s.binData.flatMap((b) => Array.from({ length: b.count }, () => b.value)),
  color:
    ["var(--primary-500)", "var(--success-500)", "var(--warning-500)"][i] ?? "var(--primary-500)",
}));

export const boxRawData: BoxPlotDatum[] = stats.slice(0, 2).map((s, i) => ({
  id: `g${i + 1}`,
  label: `Group ${i + 1}`,
  color: ["var(--primary-500)", "var(--success-500)"][i] ?? "var(--primary-500)",
  // make raw samples from the bins
  values: s.binData.flatMap((b) => Array.from({ length: b.count }, () => b.value)),
}));

// ──────────  HEATMAP ──────────

const heatX = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const heatY = ["CPU", "RAM", "Disk"];

export const heatData: HeatmapCell[] = heatX.flatMap((x) =>
  heatY.map((y) => ({
    x,
    y,
    value: Math.round(rng() * 100),
  })),
);

// ──────────  RADIAL RING ──────────

export const radialRingData: RadialRingDatum[] = [
  { id: "a", label: "Item 1", value: 75, color: "var(--primary-500)" },
  { id: "b", label: "Item 2", value: 55, color: "rgba(59,130,246,0.75)" },
  { id: "c", label: "Item 3", value: 35, color: "rgba(59,130,246,0.55)" },
  { id: "d", label: "Item 4", value: 20, color: "rgba(59,130,246,0.35)" },
];

// ──────────  POLAR ──────────

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

export const polarSeries: PolarSeries[] = [
  {
    id: "a",
    label: "Item",
    color: "var(--primary-500)",
    data: months.map((m) => ({ angleLabel: m, value: Math.round(10 + rng() * 200) })),
  },
  {
    id: "b",
    label: "Item",
    color: "var(--primary-300)",
    data: months.map((m) => ({ angleLabel: m, value: Math.round(10 + rng() * 160) })),
  },
];

// ──────────  FUNNEL ──────────

export const funnelSteps: FunnelStep[] = [
  { id: "v", label: "Visits", value: 9000, color: "rgba(59,130,246,0.95)" },
  { id: "s", label: "Signups", value: 2500, color: "rgba(59,130,246,0.75)" },
  { id: "t", label: "Trials", value: 1100, color: "rgba(59,130,246,0.55)" },
  { id: "p", label: "Paid", value: 300, color: "rgba(245,158,11,0.9)" },
];


// ──────────  BAR GAUGE ──────────

export const barSolidData: BarGaugeDatum[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map(
  (m) => ({
    id: m.toLowerCase(),
    label: m,
    value: Math.round(70 + rng() * 25),
    max: 100,
  }),
);

export const barStackedData: BarGaugeDatum[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map(
  (m) => ({
    id: m.toLowerCase(),
    label: m,
    value: 0,
    max: 40,
    segments: [
      {
        id: "s1",
        label: "Item 1",
        value: Math.round(6 + rng() * 8),
        color: "rgba(59,130,246,0.95)",
      },
      {
        id: "s2",
        label: "Item 2",
        value: Math.round(6 + rng() * 8),
        color: "rgba(96,165,250,0.75)",
      },
      {
        id: "s3",
        label: "Item 3",
        value: Math.round(4 + rng() * 6),
        color: "rgba(167,139,250,0.80)",
      },
      {
        id: "s4",
        label: "Item 4",
        value: Math.round(2 + rng() * 6),
        color: "rgba(245,158,11,0.85)",
      },
    ],
  }),
);
