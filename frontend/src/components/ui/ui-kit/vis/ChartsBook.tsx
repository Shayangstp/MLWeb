import React from "react";
import { LineChart } from "./charts/LineChart";
import { AreaChart } from "./charts/AreaChart";
import { PieChart } from "./charts/PieChart";
import { RadarChart } from "./charts/RadarChart";
import { RadialBarChart } from "./charts/RadialBarChart";
import { GaugeChart } from "./charts/GuageChart";
import { ScatterChart } from "./charts/ScatterChart";
import { ViolinChart } from "./charts/ViolinChart";
import { BoxPlotChart } from "./charts/BoxPlotChart";
import { BarChart } from "./charts/BarChart";
import { HeatmapChart } from "./charts/HeatmapChart";
import { RadialRingChart } from "./charts/RadialChart";
import { PolarChart } from "./charts/PolarChart";
import { FunnelChart } from "./charts/FunnelChart";
import { BarGaugeChart } from "./charts/BarGuageChart";
import {
  areaSeries,
  barData,
  barSolidData,
  barStackedData,
  funnelSteps,
  heatData,
  lineSeries,
  pieData,
  polarSeries,
  radarAxes,
  radarSeries,
  radialBarData,
  scatterSeries,
  violinData,
} from "./mock/MockChartData";
import { radialData, rawData } from "./mock/constant";

const ChartBox: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="p-4">{children}</div>;
};

export const BarChartPrev = () => {
  return (
    <ChartBox>
      <BarChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: false,
          brush: true,
          pan: true,
        }}
        data={barData}
        label="Bar Series"
        legend={[
          { id: "revenue", label: "Revenue", color: "var(--primary-500)" },
          { id: "profit", label: "Profit", color: "var(--success-500)" },
        ]}
      />
    </ChartBox>
  );
};

export const LineChartPrev = () => {
  return (
    <ChartBox>
      <LineChart series={lineSeries} label="Line Series" smooth={false} />
    </ChartBox>
  );
};

export const AreaChartPrev = () => {
  return (
    <ChartBox>
      <AreaChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        series={areaSeries}
        label="Area Series"
      />
    </ChartBox>
  );
};

export const PieChartPrev = () => {
  return (
    <ChartBox>
      <PieChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        data={pieData}
        label="Pie Series"
      />
    </ChartBox>
  );
};

export const RadarChartPrev = () => {
  return (
    <ChartBox>
      <RadarChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        axes={radarAxes}
        series={radarSeries}
        label="Radar Series"
      />
    </ChartBox>
  );
};

// fix
export const RadialBarChartPrev = () => {
  return (
    <ChartBox>
      <RadialBarChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        data={radialBarData}
        label="Radial Bar Series"
      />
    </ChartBox>
  );
};

export const RadialRingChartPrev = () => {
  return (
    <ChartBox>
      <RadialRingChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Radial Ring Series"
        data={radialData}
      />
    </ChartBox>
  );
};

export const ViolinChartPrev = () => {
  return (
    <ChartBox>
      <ViolinChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Violin"
        data={violinData}
      />
    </ChartBox>
  );
};

// fix
export const GaugeChartSolidPrev = () => {
  return (
    <ChartBox>
      <GaugeChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Guage Solid"
        value={62}
        variant="solid"
        solidColor="var(--primary-500)"
        showNeedle={false}
      />
    </ChartBox>
  );
};

export const GaugeChartGradientPrev = () => {
  return (
    <ChartBox>
      <GaugeChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Guage gradient"
        value={80}
        variant="gradient"
        gradientStops={[
          { offset: 0, color: "var(--success-500)" },
          { offset: 0.6, color: "var(--warning-500)" },
          { offset: 1, color: "var(--error-500)" },
        ]}
      />
    </ChartBox>
  );
};

export const ScatterChartPrev = () => {
  return (
    <ChartBox>
      <ScatterChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Scatter"
        series={scatterSeries}
        dotRadius={2}
      />
    </ChartBox>
  );
};

export const BoxPlotChartPrevRaw = () => {
  return (
    <ChartBox>
      <BoxPlotChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Box Plot (raw)"
        data={rawData}
      />
    </ChartBox>
  );
};

export const HeatmapChartPrev = () => {
  return (
    <ChartBox>
      <HeatmapChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Heatmap"
        data={heatData}
      />
    </ChartBox>
  );
};

export const PolarChartPrev = () => {
  return (
    <ChartBox>
      <PolarChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Polar Series"
        series={polarSeries}
        innerRadiusRatio={0.3}
      />
    </ChartBox>
  );
};

export const FunnelChartPrev = () => {
  return (
    <ChartBox>
      <FunnelChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Funnel Chart"
        data={funnelSteps}
      />
    </ChartBox>
  );
};

export const BarGuageSolidPrev = () => {
  return (
    <ChartBox>
      <BarGaugeChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Solid"
        data={barSolidData}
        variant="solid"
        solidColor="var(--primary-500)"
        valueLabelFormat={(v) => `${v} GB`}
      />
    </ChartBox>
  );
};

export const BarGuageGradientPrev = () => {
  return (
    <ChartBox>
      <BarGaugeChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Gradient"
        data={barSolidData}
        variant="gradient"
        valueLabelFormat={(v) => `${v} GB`}
        gradientStops={[
          { offset: 0, color: "rgba(34,197,94,0.95)" },
          { offset: 0.55, color: "rgba(245,158,11,0.95)" },
          { offset: 1, color: "rgba(239,68,68,0.95)" },
        ]}
      />
    </ChartBox>
  );
};

export const BarGuageStackedPrev = () => {
  return (
    <ChartBox>
      <BarGaugeChart
        actionsEnabled={{
          zoom_in: true,
          zoom_out: true,
          reset: true,
          download_png: true,
          brush: true,
          pan: true,
        }}
        label="Stacked"
        data={barStackedData}
        variant="stacked"
        valueLabelFormat={(v) => `${v} GB`}
      />
    </ChartBox>
  );
};

const ChartsBook: React.FC = () => {
  return (
    <div className="w-full h-[calc(100vh-4.5rem)] overflow-hidden">
      <div id="container" className="h-[95%] p-1 flex gap-1 overflow-y-auto flex-wrap">
        <div onWheel={(e) => e.stopPropagation()} className="border w-[49%]">
          <BarChartPrev />
        </div>

        <div className="border w-[49%]">
          <LineChartPrev />
        </div>

        <div className="border w-[49%]">
          <AreaChartPrev />
        </div>

        <div className="border w-[49%]">
          <PieChartPrev />
        </div>

        <div className="border w-[49%]">
          <RadarChartPrev />
        </div>

        <div className="border w-[49%]">
          <RadialBarChartPrev />
        </div>

        <div className="border w-[49%]">
          <RadialRingChartPrev />
        </div>

        <div className="border w-[49%]">
          <ScatterChartPrev />
        </div>

        <div className="border w-[49%]">
          <ViolinChartPrev />
        </div>

        <div className="border w-[49%]">
          <BoxPlotChartPrevRaw />
        </div>

        <div className="border w-[49%]">
          <HeatmapChartPrev />
        </div>

        <div className="border w-[49%]">
          <GaugeChartSolidPrev />
        </div>

        <div className="border w-[49%]">
          <GaugeChartGradientPrev />
        </div>

        <div className="border w-[49%]">
          <PolarChartPrev />
        </div>

        <div className="border w-[49%]">
          <FunnelChartPrev />
        </div>

        <div className="border w-[49%]">
          <BarGuageSolidPrev />
        </div>

        <div className="border w-[49%]">
          <BarGuageGradientPrev />
        </div>

        <div className="border w-[49%]">
          <BarGuageStackedPrev />
        </div>
      </div>
    </div>
  );
};

export default ChartsBook;
