import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { LinePath, Circle } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Brush } from "@visx/brush";
import type { Bounds } from "@visx/brush/lib/types";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { format as d3Format } from "d3-format";
import { bisectCenter } from "d3-array";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { getGridTickValues } from "../utils/getGridTickValues";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";
import { useChartController } from "../useChartController";
import { Zoom } from "@visx/zoom";
import { curveMonotoneX } from "@visx/curve";

export type LinePoint = {
  x: string;
  y: number;
};

export type LineSeries = {
  id: string;
  label: string;
  color: string;
  data: LinePoint[];
};

type LegendItem = { id: string; label: string; color: string };

type Props = {
  series: LineSeries[];

  legend?: LegendItem[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  showGrid?: boolean;
  showAxis?: boolean;
  showDots?: boolean;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  smooth?: boolean;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

export const LineChart: React.FC<Props> = ({
  series,
  legend,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },
  valueFormat = (v) => d3Format(",")(v),
  showGrid = true,
  showAxis = true,
  showDots = true,
  theme = defaultChartTheme,
  showLegend = true,
  emptyText = "No data",
  smooth = true,
  actionsEnabled,
}) => {
  const hasData = Boolean(series?.length && series.some((s) => s.data?.length));
  if (!hasData) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-800/40 bg-slate-950/20"
        style={{ height }}
      >
        <span className="text-sm text-additional-400">{emptyText}</span>
      </div>
    );
  }

  const xDomain = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const s of series) {
      for (const p of s.data) {
        if (!seen.has(p.x)) {
          seen.add(p.x);
          out.push(p.x);
        }
      }
    }
    return out;
  }, [series]);

  const legendItems: LegendItem[] = useMemo(() => {
    if (legend?.length) return legend;
    return series.map((s) => ({
      id: s.id,
      label: s.label ?? s.id,
      color: s.color ?? "var(--primary-500)",
    }));
  }, [legend, series]);

  const colorById = useMemo(
    () => Object.fromEntries(legendItems.map((l) => [l.id, l.color])),
    [legendItems],
  );

  // tooltip
  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    x: string;
    y: number;
    seriesId: string;
  }>();

  // controller
  const controller = useChartController();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "line-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        {...(actionsEnabled ? { actions: controller.actions as any } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const maxValue = Math.max(0, ...series.flatMap((s) => s.data.map((p) => p.y ?? 0)));

          const xScale = scaleBand<string>({
            domain: xDomain,
            range: [0, xMax],
            padding: 0.25,
          });

          const yScale = scaleLinear<number>({
            domain: [0, maxValue],
            range: [yMax, 0],
            nice: true,
          });

          const clipId = `clip-${(label ?? "line").replace(/\s+/g, "-")}-${series.length}`;

          // Precompute numeric x centers for nearest-point search
          const xCenters = xDomain.map((k) => {
            const x0 = xScale(k) ?? 0;
            return x0 + xScale.bandwidth() / 2;
          });

          // pick nearest series point for a given "content-space" x center
          function nearestPointAtX(contentX: number) {
            // find nearest xDomain index by comparing to centers
            const idx = bisectCenter(xCenters, contentX);
            const clampedIdx = Math.max(0, Math.min(xDomain.length - 1, idx));
            const xKey = xDomain[clampedIdx];

            return { xKey, idx: clampedIdx };
          }

          return (
            <Zoom
              width={width}
              height={svgHeight}
              scaleXMin={1}
              scaleXMax={10}
              scaleYMin={1}
              scaleYMax={10}
            >
              {(zoom) => {
                controller.attachZoom(zoom as any, { xMax, yMax });

                const overlayHandlers = controller.getOverlayHandlers({
                  zoom: zoom as any,
                  margin: { top: margin.top, left: margin.left },
                  xMax,
                  yMax,
                  showTooltip,
                  hideTooltip,

                  getTooltipData: ({ px, py, zoom }) => {
                    const t = zoom.transformMatrix;
                    const zx = (px - t.translateX) / t.scaleX;
                    const zy = (py - t.translateY) / t.scaleY;

                    if (zx < 0 || zx > xMax || zy < 0 || zy > yMax) return null;

                    const { xKey } = nearestPointAtX(zx);

                    let best: { seriesId: string; x: string; y: number; dist: number } | null =
                      null;

                    for (const s of series) {
                      const p = s.data.find((pt) => pt.x === xKey);
                      if (!p) continue;

                      const pyScreen = yScale(p.y) ?? 0;
                      const d = Math.abs(pyScreen - zy);

                      if (!best || d < best.dist) {
                        best = { seriesId: s.id, x: xKey, y: p.y, dist: d };
                      }
                    }

                    if (!best) return null;

                    return { x: best.x, y: best.y, seriesId: best.seriesId };
                  },
                });

                return (
                  <Fragment>
                    <svg
                      ref={svgRef}
                      width={width}
                      height={svgHeight}
                      style={{ background: theme.background }}
                    >
                      <defs>
                        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                          <rect x={0} y={0} width={xMax} height={yMax} />
                        </clipPath>
                      </defs>

                      <Group left={margin.left} top={margin.top} onMouseLeave={hideTooltip}>
                        {showGrid && (
                          <GridRows
                            scale={yScale}
                            width={xMax}
                            stroke={theme.grid}
                            tickValues={getGridTickValues(maxValue, 100)}
                          />
                        )}

                        <Group clipPath={`url(#${clipId})`}>
                          <Group transform={zoom.toString()}>
                            {series.map((s) => {
                              const color = colorById[s.id] ?? "var(--primary-500)";

                              return (
                                <Fragment key={s.id}>
                                  <LinePath<LinePoint>
                                    data={s.data}
                                    curve={smooth ? curveMonotoneX : undefined}
                                    x={(d) => {
                                      const x0 = xScale(d.x);
                                      if (x0 == null) return 0;
                                      return x0 + xScale.bandwidth() / 2;
                                    }}
                                    y={(d) => yScale(d.y) ?? 0}
                                    stroke={color}
                                    strokeWidth={2}
                                  />

                                  {showDots &&
                                    s.data.map((p) => {
                                      const x0 = xScale(p.x);
                                      if (x0 == null) return null;
                                      const cx = x0 + xScale.bandwidth() / 2;
                                      const cy = yScale(p.y) ?? 0;

                                      return (
                                        <Circle
                                          key={`${s.id}-${p.x}`}
                                          cx={cx}
                                          cy={cy}
                                          r={3}
                                          fill={theme.background ?? "#0b1220"}
                                          stroke={color}
                                          strokeWidth={2}
                                        />
                                      );
                                    })}
                                </Fragment>
                              );
                            })}
                          </Group>

                          {controller.brushOn && (
                            <Brush
                              width={xMax}
                              height={yMax}
                              xScale={scaleLinear({ domain: [0, xMax], range: [0, xMax] })}
                              yScale={scaleLinear({ domain: [0, yMax], range: [0, yMax] })}
                              margin={{ top: margin.top, left: margin.left, right: 0, bottom: 0 }}
                              brushDirection="both"
                              resizeTriggerAreas={["left", "right", "top", "bottom"]}
                              onBrushEnd={(bounds: Bounds | null) => {
                                if (!bounds) return;

                                const x0Sel = Math.min(bounds.x0, bounds.x1);
                                const x1Sel = Math.max(bounds.x0, bounds.x1);
                                const y0Sel = Math.min(bounds.y0, bounds.y1);
                                const y1Sel = Math.max(bounds.y0, bounds.y1);

                                const w = Math.max(1, x1Sel - x0Sel);
                                const h = Math.max(1, y1Sel - y0Sel);

                                const sX = xMax / w;
                                const sY = yMax / h;

                                zoom.setTransformMatrix({
                                  scaleX: sX,
                                  scaleY: sY,
                                  translateX: -x0Sel * sX,
                                  translateY: -y0Sel * sY,
                                  skewX: 0,
                                  skewY: 0,
                                });

                                controller.clampTransform();
                                controller.setBrushOn(false);
                              }}
                            />
                          )}
                        </Group>

                        {/* axes not zoomed */}
                        {showAxis && (
                          <>
                            <AxisLeft
                              scale={yScale}
                              tickValues={getGridTickValues(maxValue, 100)}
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

                        {/* overlay */}
                        {!controller.brushOn && (
                          <rect
                            x={0}
                            y={0}
                            width={xMax}
                            height={yMax}
                            fill="transparent"
                            style={{
                              cursor: controller.panOn ? "grab" : "default",
                              touchAction: "none",
                            }}
                            {...overlayHandlers}
                          />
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
                          <div className="font-medium">{tooltipData.x}</div>
                          <div className="opacity-90">
                            {legendItems.find((l) => l.id === tooltipData.seriesId)?.label ??
                              tooltipData.seriesId}
                            : {valueFormat(tooltipData.y)}
                          </div>
                        </div>
                      </TooltipWithBounds>
                    )}
                  </Fragment>
                );
              }}
            </Zoom>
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
