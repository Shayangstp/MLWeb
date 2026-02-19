import { AreaSeries } from "../charts/AreaChart";
import { BarDatum } from "../charts/BarChart";
import { BarGaugeDatum } from "../charts/BarGuageChart";
import { BoxPlotDatum } from "../charts/BoxPlotChart";
import { FunnelStep } from "../charts/FunnelChart";
import { HeatmapCell } from "../charts/HeatmapChart";
import { LineSeries } from "../charts/LineChart";
import { PieDatum } from "../charts/PieChart";
import { PolarSeries } from "../charts/PolarChart";
import { RadarAxis, RadarSeries } from "../charts/RadarChart";
import { RadialBarDatum } from "../charts/RadialBarChart";
import { RadialRingDatum } from "../charts/RadialChart";
import { ScatterSeries } from "../charts/ScatterChart";
import { ViolinDatum } from "../charts/ViolinChart";

export const barData: BarDatum[] = [
  { label: "Mon", values: { revenue: 120, profit: 40 } },
  { label: "Tue", values: { revenue: 80, profit: 22 } },
  { label: "Wed", values: { revenue: 160, profit: 60 } },
  { label: "Thu", values: { revenue: 40, profit: 10 } },
  { label: "Fri", values: { revenue: 210, profit: 90 } },
];

export const lineSeries: LineSeries[] = [
  {
    id: "revenue",
    label: "Revenue",
    color: "var(--primary-500)",
    data: [
      { x: "Mon", y: 120 },
      { x: "Tue", y: 80 },
      { x: "Wed", y: 160 },
      { x: "Thu", y: 40 },
      { x: "Fri", y: 210 },
    ],
  },
  {
    id: "profit",
    label: "Profit",
    color: "var(--success-500)",
    data: [
      { x: "Mon", y: 40 },
      { x: "Tue", y: 22 },
      { x: "Wed", y: 60 },
      { x: "Thu", y: 10 },
      { x: "Fri", y: 90 },
    ],
  },
];

export const areaSeries: AreaSeries[] = [
  {
    id: "revenue",
    label: "Revenue",
    color: "var(--primary-500)",
    data: lineSeries[0].data,
  },
  {
    id: "profit",
    label: "Profit",
    color: "var(--success-500)",
    data: lineSeries[1].data,
  },
];

export const pieData: PieDatum[] = [
  { id: "revenue", label: "Revenue", value: 610, color: "var(--primary-500)" },
  { id: "profit", label: "Profit", value: 222, color: "var(--success-500)" },
  { id: "cost", label: "Cost", value: 388, color: "var(--additional-500)" },
];

export const radarAxes: RadarAxis[] = [
  { id: "speed", label: "Speed" },
  { id: "quality", label: "Quality" },
  { id: "uptime", label: "Uptime" },
  { id: "cost", label: "Cost" },
  { id: "security", label: "Security" },
];

export const radarSeries: RadarSeries[] = [
  {
    id: "current",
    label: "Current",
    color: "var(--primary-500)",
    values: { speed: 78, quality: 62, uptime: 88, cost: 40, security: 70 },
  },
  {
    id: "target",
    label: "Target",
    color: "var(--success-500)",
    values: { speed: 90, quality: 80, uptime: 95, cost: 55, security: 85 },
  },
];

export const radialBarData: RadialBarDatum[] = [
  { id: "mon", label: "Mon", value: 120, color: "var(--primary-500)" },
  { id: "tue", label: "Tue", value: 80, color: "var(--info-500)" },
  { id: "wed", label: "Wed", value: 160, color: "var(--success-500)" },
  { id: "thu", label: "Thu", value: 40, color: "var(--warning-500)" },
  { id: "fri", label: "Fri", value: 210, color: "var(--additional-500)" },
];

export const scatterSeries: ScatterSeries[] = [
  {
    id: "revenue",
    label: "Revenue",
    color: "var(--primary-500)",
    data: [
      { x: 10, y: 120, label: "Mon" },
      { x: 20, y: 80, label: "Tue" },
      { x: 30, y: 160, label: "Wed" },
      { x: 40, y: 40, label: "Thu" },
      { x: 50, y: 210, label: "Fri" },
    ],
  },
  {
    id: "profit",
    label: "Profit",
    color: "var(--success-500)",
    data: [
      { x: 10, y: 40, label: "Mon" },
      { x: 20, y: 22, label: "Tue" },
      { x: 30, y: 60, label: "Wed" },
      { x: 40, y: 10, label: "Thu" },
      { x: 50, y: 90, label: "Fri" },
    ],
  },
];

export const violinData: ViolinDatum[] = [
  { label: "Mon", values: [12, 14, 18, 20, 22, 25, 28], color: "var(--primary-500)" },
  { label: "Tue", values: [8, 9, 10, 11, 12, 12, 13, 14], color: "var(--success-500)" },
  { label: "Wed", values: [20, 25, 30, 33, 35, 40], color: "var(--warning-500)" },
];

export const rawData: BoxPlotDatum[] = [
  {
    id: "mon",
    label: "Mon",
    color: "var(--primary-500)",
    values: [12, 14, 18, 20, 22, 25, 28, 26, 23, 19],
  },
  {
    id: "tue",
    label: "Tue",
    color: "var(--success-500)",
    values: [8, 9, 10, 11, 12, 12, 13, 14, 15, 10],
  },
];

export const heatData: HeatmapCell[] = [
  { x: "Mon", y: "CPU", value: 20 },
  { x: "Tue", y: "CPU", value: 60 },
  { x: "Wed", y: "CPU", value: 10 },

  { x: "Mon", y: "RAM", value: 35 },
  { x: "Tue", y: "RAM", value: 80 },
  { x: "Wed", y: "RAM", value: 50 },

  { x: "Mon", y: "Disk", value: 5 },
  { x: "Tue", y: "Disk", value: 30 },
  { x: "Wed", y: "Disk", value: 90 },
];

export const radialData: RadialRingDatum[] = [
  { id: "a", label: "Item 1", value: 75, color: "var(--primary-500)" },
  { id: "b", label: "Item 2", value: 55, color: "rgba(59,130,246,0.75)" },
  { id: "c", label: "Item 3", value: 35, color: "rgba(59,130,246,0.55)" },
  { id: "d", label: "Item 4", value: 20, color: "rgba(59,130,246,0.35)" },
];

export const polarSeries: PolarSeries[] = [
  {
    id: "a",
    label: "Item",
    color: "var(--primary-500)",
    data: [
      { angleLabel: "Jan", value: 170 },
      { angleLabel: "Feb", value: 84 },
      { angleLabel: "Mar", value: 90 },
      { angleLabel: "Apr", value: 36 },
      { angleLabel: "May", value: 140 },
      { angleLabel: "Jun", value: 190 },
      { angleLabel: "Jul", value: 30 },
      { angleLabel: "Aug", value: 121 },
    ],
  },
  {
    id: "b",
    label: "Item",
    color: "var(--primary-300)",
    data: [
      { angleLabel: "Jan", value: 120 },
      { angleLabel: "Feb", value: 60 },
      { angleLabel: "Mar", value: 80 },
      { angleLabel: "Apr", value: 20 },
      { angleLabel: "May", value: 110 },
      { angleLabel: "Jun", value: 150 },
      { angleLabel: "Jul", value: 10 },
      { angleLabel: "Aug", value: 90 },
    ],
  },
];

export const funnelSteps: FunnelStep[] = [
  { id: "v", label: "Visits", value: 9000, color: "rgba(59,130,246,0.95)" },
  { id: "s", label: "Signups", value: 2500, color: "rgba(59,130,246,0.75)" },
  { id: "t", label: "Trials", value: 1100, color: "rgba(59,130,246,0.55)" },
  { id: "p", label: "Paid", value: 300, color: "rgba(245,158,11,0.9)" },
];

export const barSolidData: BarGaugeDatum[] = [
  { id: "jan", label: "Jan", value: 80, max: 100 },
  { id: "feb", label: "Feb", value: 80, max: 100 },
  { id: "mar", label: "Mar", value: 80, max: 100 },
  { id: "apr", label: "Apr", value: 87, max: 100 },
  { id: "may", label: "May", value: 90, max: 100 },
  { id: "jun", label: "Jun", value: 80, max: 100 },
];

export const barStackedData: BarGaugeDatum[] = [
  {
    id: "jan",
    label: "Jan",
    value: 0,
    max: 40,
    segments: [
      { id: "s1", label: "Item 1", value: 10, color: "rgba(59,130,246,0.95)" },
      { id: "s2", label: "Item 2", value: 12, color: "rgba(96,165,250,0.75)" },
      { id: "s3", label: "Item 3", value: 8, color: "rgba(167,139,250,0.80)" },
      { id: "s4", label: "Item 4", value: 5, color: "rgba(245,158,11,0.85)" },
    ],
  },
  // repeat for Feb..Jun
];
