import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { HeatmapRect } from "@visx/heatmap";
import { scaleBand, scaleLinear } from "@visx/scale";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";

export type HeatmapCell = {
  x: string;
  y: string;
  value: number | null;
};

type Props = {
  data: HeatmapCell[];

  label?: string;
  height?: number;
  margin?: ChartMargin;

  // domain orders (optional); if not provided derived from data order
  xDomain?: string[];
  yDomain?: string[];

  cellPadding?: number;

  colorRange?: [string, string];

  showAxis?: boolean;

  valueFormat?: (v: number) => string;

  theme?: ChartTheme;
  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

function uniqueInOrder(list: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of list) {
    if (!seen.has(v)) {
      seen.add(v);
      out.push(v);
    }
  }
  return out;
}

export const HeatmapChart: React.FC<Props> = ({
  data,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 44, left: 56 },

  xDomain,
  yDomain,

  cellPadding = 2,
  colorRange = ["rgba(56,189,248,0.10)", "rgba(56,189,248,0.95)"],

  showAxis = true,

  valueFormat = (v) => d3Format(",")(v),

  theme = defaultChartTheme,
  emptyText = "No data",

  actionsEnabled,
}) => {
  const cleaned = useMemo(
    () =>
      (data ?? []).filter(
        (d) => typeof d.x === "string" && typeof d.y === "string" && d.value !== undefined,
      ),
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

  const xKeys = useMemo(
    () => xDomain ?? uniqueInOrder(cleaned.map((d) => d.x)),
    [cleaned, xDomain],
  );
  const yKeys = useMemo(
    () => yDomain ?? uniqueInOrder(cleaned.map((d) => d.y)),
    [cleaned, yDomain],
  );

  const values = useMemo(
    () => cleaned.map((d) => (d.value == null ? NaN : d.value)).filter((v) => Number.isFinite(v)),
    [cleaned],
  );

  const minV = Math.min(...values);
  const maxV = Math.max(...values);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    x: string;
    y: string;
    value: number | null;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "heatmap"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const xBand = scaleBand<string>({
            domain: xKeys,
            range: [0, xMax],
            padding: 0,
          });

          const yBand = scaleBand<string>({
            domain: yKeys,
            range: [0, yMax],
            padding: 0,
          });

          const xScale = (columnIndex: number) => xBand(xKeys[columnIndex]) ?? 0;
          const yScale = (rowIndex: number) => yBand(yKeys[rowIndex]) ?? 0;

          const colorScale = scaleLinear<string>({
            domain: [minV, maxV],
            range: colorRange,
            clamp: true,
          });

          const rows = yKeys.map((rowKey) => ({
            bin: rowKey,
            bins: xKeys.map((colKey) => {
              const found = cleaned.find((d) => d.x === colKey && d.y === rowKey);
              return {
                x: colKey,
                y: rowKey,
                count: found?.value ?? null,
              };
            }),
          }));

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={margin.left} top={margin.top} onMouseLeave={hideTooltip}>
                  <HeatmapRect
                    data={rows}
                    xScale={xScale}
                    yScale={yScale}
                    binWidth={xBand.bandwidth()}
                    binHeight={yBand.bandwidth()}
                    gap={cellPadding}
                  >
                    {(heatmap: any) =>
                      heatmap.map((rowBins: any) =>
                        rowBins.map((bin: any) => {
                          const v = bin.count;
                          const fill =
                            v == null || !Number.isFinite(v)
                              ? "rgba(148,163,184,0.10)"
                              : (colorScale(v) as unknown as string);

                          return (
                            <rect
                              key={`${bin.row}-${bin.column}`}
                              x={bin.x}
                              y={bin.y}
                              width={bin.width}
                              height={bin.height}
                              rx={6}
                              fill={fill}
                              stroke="rgba(148,163,184,0.10)"
                              strokeWidth={1}
                              onMouseMove={(e) => {
                                const svg = (e.currentTarget as any).ownerSVGElement;
                                const p = svg ? localPoint(svg, e) : null;
                                if (!p) return;

                                showTooltip({
                                  tooltipLeft: p.x + 12,
                                  tooltipTop: p.y + 12,
                                  tooltipData: { x: bin.column, y: bin.row, value: v },
                                });
                              }}
                            />
                          );
                        }),
                      )
                    }
                  </HeatmapRect>

                  {showAxis && (
                    <>
                      <AxisLeft
                        scale={yBand}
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
                        scale={xBand}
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
                    <div className="font-medium">
                      {tooltipData.y} / {tooltipData.x}
                    </div>
                    <div className="opacity-90">
                      {tooltipData.value == null ? "—" : valueFormat(tooltipData.value)}
                    </div>
                  </div>
                </TooltipWithBounds>
              )}
            </Fragment>
          );
        }}
      </ChartContainer>
    </div>
  );
};
