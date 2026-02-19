import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { scaleBand, scaleLinear } from "@visx/scale";
import { LinePath } from "@visx/shape";
import { curveCatmullRom } from "@visx/curve";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { getGridTickValues } from "../utils/getGridTickValues";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type ViolinDatum = {
  label: string;
  values: number[];
  id?: string;
  color?: string;
};

type LegendItem = { id: string; label: string; color: string };

type Props = {
  data: ViolinDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  // KDE quality  smoothness
  steps?: number;
  bandwidth?: number;

  // visual
  padding?: number;
  maxViolinWidth?: number;

  showGrid?: boolean;
  showAxis?: boolean;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;
  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

// const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function median(sorted: number[]) {
  const n = sorted.length;
  if (!n) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function quantile(sorted: number[], q: number) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] === undefined) return sorted[base];
  return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
}

// epanechnikov kernel
function epanechnikovKernel(bw: number) {
  return (u: number) => {
    const x = u / bw;
    if (Math.abs(x) <= 1) return (0.75 * (1 - x * x)) / bw;
    return 0;
  };
}

// simple KDE
function kde(values: number[], ys: number[], bw: number) {
  const K = epanechnikovKernel(bw);
  const n = values.length || 1;
  return ys.map((y) => {
    let sum = 0;
    for (const v of values) sum += K(y - v);
    return { y, d: sum / n };
  });
}

// bandwidth heuristic (Scott-ish)
function estimateBandwidth(values: number[]) {
  const n = values.length;
  if (n < 2) return 1;

  const sorted = [...values].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;

  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const variance = sorted.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (n - 1);
  const sd = Math.sqrt(Math.max(variance, 1e-9));

  const sigma = Math.min(sd, iqr / 1.34) || sd || 1;
  return 1.06 * sigma * Math.pow(n, -1 / 5);
}

export const ViolinChart: React.FC<Props> = ({
  data,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },

  valueFormat = (v) => d3Format(",")(v),

  steps = 44,
  bandwidth,

  padding = 0.3,
  maxViolinWidth = 44,

  showGrid = true,
  showAxis = true,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const cleaned = useMemo(
    () =>
      (data ?? [])
        .map((d, i) => ({
          ...d,
          id: d.id ?? d.label ?? `s${i}`,
          color: d.color ?? "var(--primary-500)",
          values: (d.values ?? []).filter((x) => Number.isFinite(x)),
        }))
        .filter((d) => d.values.length > 0),
    [data],
  );

  if (!cleaned.length) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-800/40 bg-slate-950/20"
        style={{ height }}
      >
        <span className="text-sm text-additional-400">{emptyText}</span>
      </div>
    );
  }

  const legendItems: LegendItem[] = useMemo(
    () => cleaned.map((d) => ({ id: d.id!, label: d.label, color: d.color! })),
    [cleaned],
  );

  const domainX = useMemo(() => cleaned.map((d) => d.label), [cleaned]);

  const all = useMemo(() => cleaned.flatMap((d) => d.values), [cleaned]);
  const globalMin = Math.min(...all);
  const globalMax = Math.max(...all);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    label: string;
    min: number;
    med: number;
    max: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "violin-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const xScale = scaleBand<string>({
            domain: domainX,
            range: [0, xMax],
            padding,
          });

          const yScale = scaleLinear<number>({
            domain: [globalMin, globalMax],
            range: [yMax, 0],
            nice: true,
          });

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
                      tickValues={getGridTickValues(globalMax - globalMin, 100)}
                    />
                  )}

                  {cleaned.map((d) => {
                    const x0 = xScale(d.label);
                    if (x0 == null) return null;

                    const centerX = x0 + xScale.bandwidth() / 2;

                    const sorted = [...d.values].sort((a, b) => a - b);
                    const dMin = sorted[0];
                    const dMed = median(sorted);
                    const dMax = sorted[sorted.length - 1];

                    // KDE along y values (in value space)
                    const y0 = globalMin;
                    const y1 = globalMax;
                    const ys = Array.from(
                      { length: steps },
                      (_, i) => y0 + (i * (y1 - y0)) / (steps - 1),
                    );

                    const bw = bandwidth ?? estimateBandwidth(d.values);
                    const dens = kde(d.values, ys, Math.max(bw, 1e-6));

                    const maxD = Math.max(...dens.map((p) => p.d)) || 1;

                    // map density to half-width
                    const halfW = Math.min(maxViolinWidth, xScale.bandwidth() / 2);
                    const wScale = scaleLinear<number>({
                      domain: [0, maxD],
                      range: [0, halfW],
                    });

                    // build mirrored path points (screen coords)
                    const leftPts = dens
                      .map((p) => ({
                        x: centerX - wScale(p.d),
                        y: yScale(p.y),
                      }))
                      .filter((p) => Number.isFinite(p.y));

                    const rightPts = dens
                      .slice()
                      .reverse()
                      .map((p) => ({
                        x: centerX + wScale(p.d),
                        y: yScale(p.y),
                      }))
                      .filter((p) => Number.isFinite(p.y));

                    const poly = [...leftPts, ...rightPts, leftPts[0]];

                    const fill = d.color ?? "var(--primary-500)";

                    // hitbox for tooltip
                    const hitW = xScale.bandwidth();
                    const hitX = x0;
                    const hitY = 0;

                    return (
                      <Group key={d.id}>
                        {/* filled violin */}
                        <LinePath
                          data={poly}
                          x={(p) => p.x}
                          y={(p) => p.y}
                          curve={curveCatmullRom}
                          fill={fill}
                          fillOpacity={0.18}
                          stroke={fill}
                          strokeWidth={2}
                        />

                        {/* median line */}
                        <line
                          x1={centerX - halfW * 0.6}
                          x2={centerX + halfW * 0.6}
                          y1={yScale(dMed)}
                          y2={yScale(dMed)}
                          stroke={fill}
                          strokeWidth={2}
                          opacity={0.9}
                        />

                        {/* invisible hitbox */}
                        <rect
                          x={hitX}
                          y={hitY}
                          width={hitW}
                          height={yMax}
                          fill="transparent"
                          onMouseMove={(e) => {
                            const svg = e.currentTarget.ownerSVGElement;
                            const p = svg ? localPoint(svg, e) : null;
                            if (!p) return;

                            showTooltip({
                              tooltipData: { label: d.label, min: dMin, med: dMed, max: dMax },
                              tooltipLeft: p.x + 12,
                              tooltipTop: p.y + 12,
                            });
                          }}
                        />
                      </Group>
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
                        hideAxisLine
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
                    <div className="font-medium">{tooltipData.label}</div>
                    <div className="opacity-90">
                      min: {valueFormat(tooltipData.min)} <br />
                      median: {valueFormat(tooltipData.med)} <br />
                      max: {valueFormat(tooltipData.max)}
                    </div>
                  </div>
                </TooltipWithBounds>
              )}
            </Fragment>
          );
        }}
      </ChartContainer>

      {showLegend && showLegend && legendItems?.length ? (
        <div className="mb-2 flex justify-center items-center">
          <Legend items={legendItems} theme={theme} />
        </div>
      ) : null}
    </div>
  );
};
