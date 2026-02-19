import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { Circle } from "@visx/shape";
import { scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Brush } from "@visx/brush";
import type { Bounds } from "@visx/brush/lib/types";
import { Zoom } from "@visx/zoom";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { getGridTickValues } from "../utils/getGridTickValues";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";
import { useChartController } from "../useChartController";

export type ScatterPoint = {
  x: number;
  y: number;
  label?: string;
};

export type ScatterSeries = {
  id: string;
  label: string;
  color: string;
  data: ScatterPoint[];
};

type LegendItem = { id: string; label: string; color: string };

type Props = {
  series: ScatterSeries[];
  legend?: LegendItem[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  xLabel?: string;
  yLabel?: string;

  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;

  showGrid?: boolean;
  showAxis?: boolean;

  dotRadius?: number;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;
  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

// const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const ScatterChart: React.FC<Props> = ({
  series,
  legend,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },

  // xLabel,
  // yLabel,

  xFormat = (v) => d3Format(",")(v),
  yFormat = (v) => d3Format(",")(v),

  showGrid = true,
  showAxis = true,

  dotRadius = 4,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",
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

  // flatten points for domains + tooltip nearest search
  const allPoints = useMemo(
    () =>
      series.flatMap((s) =>
        (s.data ?? []).map((p) => ({ ...p, __seriesId: s.id, __seriesLabel: s.label })),
      ),
    [series],
  );

  const xMin = Math.min(...allPoints.map((p) => p.x));
  const xMax = Math.max(...allPoints.map((p) => p.x));
  const yMin = Math.min(...allPoints.map((p) => p.y));
  const yMax = Math.max(...allPoints.map((p) => p.y));

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    x: number;
    y: number;
    label?: string;
    seriesId: string;
    seriesLabel: string;
  }>();

  const controller = useChartController();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "scatter-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        {...(actionsEnabled ? { actions: controller.actions as any } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xW = innerWidth;
          const yH = innerHeight;

          const xScale = scaleLinear<number>({
            domain: [xMin, xMax],
            range: [0, xW],
            nice: true,
          });

          const yScale = scaleLinear<number>({
            domain: [yMin, yMax],
            range: [yH, 0],
            nice: true,
          });

          const clipId = `clip-${(label ?? "scatter").replace(/\s+/g, "-")}-${series.length}`;

          // nearest-point search in content-space
          function nearestPoint(contentX: number, contentY: number) {
            let best: {
              x: number;
              y: number;
              label?: string;
              seriesId: string;
              seriesLabel: string;
              dist2: number;
            } | null = null;

            for (const p of allPoints) {
              const px = xScale(p.x) ?? 0;
              const py = yScale(p.y) ?? 0;
              const dx = px - contentX;
              const dy = py - contentY;
              const d2 = dx * dx + dy * dy;

              if (!best || d2 < best.dist2) {
                best = {
                  x: p.x,
                  y: p.y,
                  label: p.label,
                  seriesId: (p as any).__seriesId,
                  seriesLabel: (p as any).__seriesLabel,
                  dist2: d2,
                };
              }
            }
            return best;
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
                controller.attachZoom(zoom as any, { xMax: xW, yMax: yH });

                const overlayHandlers = controller.getOverlayHandlers({
                  zoom: zoom as any,
                  margin: { top: margin.top, left: margin.left },
                  xMax: xW,
                  yMax: yH,
                  showTooltip,
                  hideTooltip,
                  getTooltipData: ({ px, py, zoom }) => {
                    const t = zoom.transformMatrix;

                    // plot-local -> content-space
                    const zx = (px - t.translateX) / t.scaleX;
                    const zy = (py - t.translateY) / t.scaleY;

                    if (zx < 0 || zx > xW || zy < 0 || zy > yH) return null;

                    const best = nearestPoint(zx, zy);
                    if (!best) return null;

                    // only show tooltip when near a dot (avoid random tooltip)
                    const hitRadius = dotRadius * 2.2;
                    if (best.dist2 > hitRadius * hitRadius) return null;

                    return {
                      x: best.x,
                      y: best.y,
                      label: best.label,
                      seriesId: best.seriesId,
                      seriesLabel: best.seriesLabel,
                    };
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
                          <rect x={0} y={0} width={xW} height={yH} />
                        </clipPath>
                      </defs>

                      <Group left={margin.left} top={margin.top} onMouseLeave={hideTooltip}>
                        {showGrid && (
                          <GridRows
                            scale={yScale}
                            width={xW}
                            stroke={theme.grid}
                            tickValues={getGridTickValues(yMax, 100)}
                          />
                        )}

                        <Group clipPath={`url(#${clipId})`}>
                          <Group transform={zoom.toString()}>
                            {series.map((s) => {
                              const color = colorById[s.id] ?? "var(--primary-500)";

                              return (
                                <Group key={s.id}>
                                  {s.data.map((p, idx) => {
                                    const cx = xScale(p.x) ?? 0;
                                    const cy = yScale(p.y) ?? 0;

                                    return (
                                      <Circle
                                        key={`${s.id}-${idx}`}
                                        cx={cx}
                                        cy={cy}
                                        r={dotRadius}
                                        fill={theme.background ?? "#0b1220"}
                                        stroke={color}
                                        strokeWidth={2}
                                      />
                                    );
                                  })}
                                </Group>
                              );
                            })}
                          </Group>

                          {controller.brushOn && (
                            <Brush
                              width={xW}
                              height={yH}
                              xScale={scaleLinear({ domain: [0, xW], range: [0, xW] })}
                              yScale={scaleLinear({ domain: [0, yH], range: [0, yH] })}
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

                                const sX = xW / w;
                                const sY = yH / h;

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
                              top={yH}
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

                        {!controller.brushOn && (
                          <rect
                            x={0}
                            y={0}
                            width={xW}
                            height={yH}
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
                          <div className="font-medium">{tooltipData.seriesLabel}</div>
                          <div className="opacity-90">
                            x: {xFormat(tooltipData.x)} — y: {yFormat(tooltipData.y)}
                          </div>
                          {tooltipData.label ? (
                            <div className="opacity-80">{tooltipData.label}</div>
                          ) : null}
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
