import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { BoxPlot } from "@visx/stats";
import { Circle } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { getGridTickValues } from "../utils/getGridTickValues";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type BoxPlotStats = {
  min: number;
  max: number;
  median: number;
  firstQuartile: number;
  thirdQuartile: number;
  outliers?: number[];
};

export type BoxPlotRawDatum = {
  id: string;
  label: string;
  color: string;
  values: number[];
};

export type BoxPlotStatsDatum = {
  id: string;
  label: string;
  color?: string;
  stats: BoxPlotStats;
};

export type BoxPlotDatum =
  | (BoxPlotRawDatum & { mode?: "raw" })
  | (BoxPlotStatsDatum & { mode?: "stats" });

type LegendItem = { id: string; label: string; color: string };

type Props = {
  data: BoxPlotDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  maxBoxWidth?: number;
  showOutliers?: boolean;

  showGrid?: boolean;
  showAxis?: boolean;

  valueFormat?: (v: number) => string;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

// ───────────────── Helpers ─────────────────
function quantile(sorted: number[], q: number) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] === undefined) return sorted[base];
  return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
}

function median(sorted: number[]) {
  return quantile(sorted, 0.5);
}

function iqrOutliers(values: number[]) {
  const sorted = [...values].filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) {
    return {
      q1: 0,
      q3: 0,
      outliers: [] as number[],
      whiskerMin: 0,
      whiskerMax: 0,
      median: 0,
    };
  }

  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;

  const outliers = sorted.filter((v) => v < lo || v > hi);
  const inliers = sorted.filter((v) => v >= lo && v <= hi);

  const whiskerMin = inliers.length ? inliers[0] : sorted[0];
  const whiskerMax = inliers.length ? inliers[inliers.length - 1] : sorted[sorted.length - 1];

  return {
    q1,
    q3,
    outliers,
    whiskerMin,
    whiskerMax,
    median: median(sorted),
  };
}

function isStatsDatum(d: BoxPlotDatum): d is BoxPlotStatsDatum {
  return (d as any).stats != null;
}

export const BoxPlotChart: React.FC<Props> = ({
  data,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },

  maxBoxWidth = 38,
  showOutliers = true,

  showGrid = true,
  showAxis = true,

  valueFormat = (v) => d3Format(",")(v),

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const normalized = useMemo(() => {
    return (data ?? [])
      .map((d) => {
        // stats input
        if (isStatsDatum(d)) {
          const s = d.stats;
          if (![s.min, s.max, s.median, s.firstQuartile, s.thirdQuartile].every(Number.isFinite))
            return null;

          const outliers = (s.outliers ?? []).filter(Number.isFinite);

          return {
            id: d.id,
            label: d.label,
            color: d.color ?? "var(--primary-500)",
            n: 0, // unknown (stats input)
            stats: {
              min: s.min,
              max: s.max,
              median: s.median,
              firstQuartile: s.firstQuartile,
              thirdQuartile: s.thirdQuartile,
              outliers,
            },
          };
        }

        // raw input
        const values = (d.values ?? []).filter(Number.isFinite);
        if (!values.length) return null;

        const st = iqrOutliers(values);

        return {
          id: d.id,
          label: d.label,
          color: d.color ?? "var(--primary-500)",
          n: values.length,
          stats: {
            min: st.whiskerMin,
            max: st.whiskerMax,
            median: st.median,
            firstQuartile: st.q1,
            thirdQuartile: st.q3,
            outliers: st.outliers,
          },
        };
      })
      .filter(Boolean) as Array<{
      id: string;
      label: string;
      color: string;
      n: number;
      stats: BoxPlotStats;
    }>;
  }, [data]);

  if (!normalized.length) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-additional-800 bg-additional-900"
        style={{ height }}
      >
        <span className="text-sm text-additional-400">{emptyText}</span>
      </div>
    );
  }

  const legendItems: LegendItem[] = useMemo(
    () => normalized.map((d) => ({ id: d.id, label: d.label, color: d.color })),
    [normalized],
  );

  const xDomain = useMemo(() => normalized.map((d) => d.label), [normalized]);

  const yValues = useMemo(() => {
    const out: number[] = [];
    for (const d of normalized) {
      out.push(
        d.stats.min,
        d.stats.max,
        d.stats.median,
        d.stats.firstQuartile,
        d.stats.thirdQuartile,
      );
      for (const o of d.stats.outliers ?? []) out.push(o);
    }
    return out;
  }, [normalized]);

  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    name: string;
    n: number;
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
    outliers: number[];
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "box-plot"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const xScale = scaleBand<string>({
            domain: xDomain,
            range: [0, xMax],
            padding: 0.4,
            round: true,
          });

          const yScale = scaleLinear<number>({
            domain: [minY, maxY],
            range: [yMax, 0],
            nice: true,
          });

          const bandW = xScale.bandwidth();
          const boxW = Math.min(maxBoxWidth, bandW);

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={margin.left} top={margin.top} onMouseLeave={hideTooltip}>
                  {showGrid && (
                    <GridRows
                      scale={yScale}
                      width={xMax}
                      stroke={theme.grid}
                      tickValues={getGridTickValues(maxY - minY, 100)}
                    />
                  )}

                  {normalized.map((d) => {
                    const x0 = xScale(d.label);
                    if (x0 == null) return null;

                    const s = d.stats;
                    const centerX = x0 + bandW / 2;
                    const left = centerX - boxW / 2;

                    const onMove = (e: React.MouseEvent<any, MouseEvent>) => {
                      const svg = (e.currentTarget as any).ownerSVGElement;
                      const p = svg ? localPoint(svg, e) : null;
                      if (!p) return;

                      showTooltip({
                        tooltipLeft: p.x + 12,
                        tooltipTop: p.y + 12,
                        tooltipData: {
                          name: d.label,
                          n: d.n,
                          min: s.min,
                          q1: s.firstQuartile,
                          median: s.median,
                          q3: s.thirdQuartile,
                          max: s.max,
                          outliers: (s.outliers ?? []).filter(Number.isFinite),
                        },
                      });
                    };

                    return (
                      <g key={d.id}>
                        <BoxPlot
                          min={s.min}
                          max={s.max}
                          firstQuartile={s.firstQuartile}
                          thirdQuartile={s.thirdQuartile}
                          median={s.median}
                          left={left}
                          boxWidth={boxW}
                          valueScale={yScale}
                          fill={d.color}
                          fillOpacity={0.14}
                          stroke={d.color}
                          strokeWidth={2}
                          outliers={[]}
                          boxProps={{ onMouseMove: onMove }}
                          minProps={{ onMouseMove: onMove }}
                          maxProps={{ onMouseMove: onMove }}
                          medianProps={{
                            style: { stroke: "rgba(226,232,240,0.9)" },
                            onMouseMove: onMove,
                          }}
                        />

                        {showOutliers &&
                          (s.outliers ?? []).map((v, i) => (
                            <Circle
                              key={`${d.id}-o-${i}`}
                              cx={centerX}
                              cy={yScale(v)}
                              r={3}
                              fill={theme.background ?? "#0b1220"}
                              stroke={d.color}
                              strokeWidth={2}
                              opacity={0.95}
                            />
                          ))}

                        <rect
                          x={x0}
                          y={0}
                          width={bandW}
                          height={yMax}
                          fill="transparent"
                          onMouseMove={onMove}
                        />
                      </g>
                    );
                  })}

                  {showAxis && (
                    <>
                      <AxisLeft
                        scale={yScale}
                        hideTicks
                        hideAxisLine
                        stroke={theme.axis}
                        tickStroke={theme.axis}
                        tickLabelProps={() => ({
                          fill: theme.label,
                          fontSize: 11,
                          textAnchor: "end",
                          dx: "-0.25em",
                          dy: "0.33em",
                        })}
                      />
                      <AxisBottom
                        top={yMax}
                        scale={xScale}
                        hideTicks
                        // hideAxisLine
                        stroke={theme.axis}
                        tickStroke={theme.axis}
                        tickLabelProps={() => ({
                          fill: theme.label,
                          fontSize: 11,
                          textAnchor: "middle",
                          dy: "0.5em",
                        })}
                      />
                    </>
                  )}
                </Group>
              </svg>

              {tooltipData && (
                <TooltipWithBounds
                  left={tooltipLeft ?? 0}
                  top={tooltipTop ?? 0}
                  style={{
                    ...defaultStyles,
                    pointerEvents: "none",
                    background: theme.tooltipBg,
                    color: theme.tooltipText,
                    border: "1px solid rgba(148,163,184,0.25)",
                    borderRadius: 10,
                    padding: "8px 10px",
                  }}
                >
                  <div className="text-xs">
                    <div className="font-medium">{tooltipData.name}</div>
                    <div className="opacity-90 mt-1">
                      {tooltipData.n ? <div>n: {tooltipData.n}</div> : null}
                      <div>max: {valueFormat(tooltipData.max)}</div>
                      <div>q3: {valueFormat(tooltipData.q3)}</div>
                      <div>median: {valueFormat(tooltipData.median)}</div>
                      <div>q1: {valueFormat(tooltipData.q1)}</div>
                      <div>min: {valueFormat(tooltipData.min)}</div>
                      {tooltipData.outliers.length ? (
                        <div className="opacity-80 mt-1">
                          outliers: {tooltipData.outliers.length}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </TooltipWithBounds>
              )}
            </Fragment>
          );
        }}
      </ChartContainer>

      {showLegend && legendItems?.length ? (
        <div className="mb-2 flex justify-center items-center">
          <Legend items={legendItems} theme={theme} />
        </div>
      ) : null}
    </div>
  );
};
