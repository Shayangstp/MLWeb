import React, { Fragment, useEffect, useMemo } from "react";
import { Group } from "@visx/group";
import { Bar } from "@visx/shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { GridRows } from "@visx/grid";
import { Brush } from "@visx/brush";
import type { Bounds } from "@visx/brush/lib/types";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { format as d3Format } from "d3-format";
import { Zoom } from "@visx/zoom";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";

import { getGridTickValues } from "../utils/getGridTickValues";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";
import { useChartController } from "../useChartController";

export type BarDatum = {
  label: string;
  values: Record<string, number>;
};

type LegendItem = { id: string; label: string; color: string };

type Props = {
  data: BarDatum[];
  legend: LegendItem[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  showGrid?: boolean;
  showAxis?: boolean;

  groupPadding?: number;
  barPadding?: number;
  barRadius?: number;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

export const BarChart: React.FC<Props> = ({
  data,
  legend,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },
  valueFormat = (v) => d3Format(",")(v),
  showGrid = true,
  showAxis = true,
  groupPadding = 0.25,
  barPadding = 0.15,
  barRadius = 8,
  theme = defaultChartTheme,
  showLegend = true,
  emptyText = "No data",
  actionsEnabled,
}) => {
  if (!data?.length) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-800/40 bg-slate-950/20"
        style={{ height }}
      >
        <span className="text-sm text-additional-400">{emptyText}</span>
      </div>
    );
  }

  const seriesIds = useMemo(() => legend.map((l) => l.id), [legend]);
  const colorById = useMemo(() => Object.fromEntries(legend.map((l) => [l.id, l.color])), [legend]);
  const xDomain = useMemo(() => data.map((d) => d.label), [data]);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    category: string;
    seriesId: string;
    value: number;
  }>();

  const controller = useChartController();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "bar-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        {...(actionsEnabled ? { actions: controller.actions as any } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          useEffect(() => {
            const el = svgRef.current;
            if (!el) return;

            const handler = (e: WheelEvent) => controller.onNativeWheel(e);

            el.addEventListener("wheel", handler, { passive: false });

            return () => el.removeEventListener("wheel", handler);
          }, [svgRef, controller]);

          const xMax = innerWidth;
          const yMax = innerHeight;

          const maxValue = Math.max(
            0,
            ...data.flatMap((d) => seriesIds.map((id) => d.values[id] ?? 0)),
          );

          const x0 = scaleBand<string>({
            domain: xDomain,
            range: [0, xMax],
            padding: groupPadding,
          });

          const x1 = scaleBand<string>({
            domain: seriesIds,
            range: [0, x0.bandwidth()],
            padding: barPadding,
          });

          const yScale = scaleLinear<number>({
            domain: [0, maxValue],
            range: [yMax, 0],
            nice: true,
          });

          const clipId = `clip-${(label ?? "bar").replace(/\s+/g, "-")}-${seriesIds.length}`;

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

                  getTooltipData: ({ px, zoom }) => {
                    const t = zoom.transformMatrix;
                    const zx = (px - t.translateX) / t.scaleX;

                    const step0 = x0.step();
                    const idx0 = Math.floor(zx / step0);
                    if (idx0 < 0 || idx0 >= xDomain.length) return null;

                    const category = xDomain[idx0];
                    const catX = x0(category);
                    if (catX == null) return null;

                    const withinGroup = zx - catX;
                    if (withinGroup < 0 || withinGroup > x0.bandwidth()) return null;

                    const step1 = x1.step();
                    const idx1 = Math.floor(withinGroup / step1);
                    if (idx1 < 0 || idx1 >= seriesIds.length) return null;

                    const seriesId = seriesIds[idx1];
                    const row = data.find((r) => r.label === category);
                    const value = row?.values?.[seriesId] ?? 0;

                    return { category, seriesId, value };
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
                            {data.map((d) => {
                              const x0Pos = x0(d.label);
                              if (x0Pos == null) return null;

                              return (
                                <Group key={d.label} left={x0Pos}>
                                  {seriesIds.map((seriesId) => {
                                    const v = d.values[seriesId] ?? 0;
                                    const x1Pos = x1(seriesId);
                                    if (x1Pos == null) return null;

                                    const barW = x1.bandwidth();
                                    const barH = yMax - (yScale(v) ?? 0);
                                    const y = yMax - barH;

                                    return (
                                      <Bar
                                        key={`${d.label}-${seriesId}`}
                                        x={x1Pos}
                                        y={y}
                                        width={barW}
                                        height={barH}
                                        rx={barRadius}
                                        fill={colorById[seriesId] ?? "var(--primary-500)"}
                                      />
                                    );
                                  })}
                                </Group>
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
                              scale={x0}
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
                          <div className="font-medium">{tooltipData.category}</div>
                          <div className="opacity-90">
                            {legend.find((l) => l.id === tooltipData.seriesId)?.label ??
                              tooltipData.seriesId}
                            : {valueFormat(tooltipData.value)}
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

      {showLegend && legend?.length ? (
        <div className="mb-2 flex justify-center items-center">
          <Legend items={legend} theme={theme} />
        </div>
      ) : null}
    </div>
  );
};
