import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { Pie } from "@visx/shape";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type PieDatum = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type Props = {
  data: PieDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  // donut mode (0..1 of radius). Ex: 0.6
  innerRadiusRatio?: number;

  // pad angle in radians. Ex: 0.01
  padAngle?: number;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

export const PieChart: React.FC<Props> = ({
  data,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  valueFormat = (v) => d3Format(",")(v),

  innerRadiusRatio = 0.0,
  padAngle = 0.01,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",
  actionsEnabled,
}) => {
  const safeData = useMemo(() => (data ?? []).filter((d) => (d.value ?? 0) > 0), [data]);

  const total = useMemo(() => safeData.reduce((acc, d) => acc + (d.value ?? 0), 0), [safeData]);

  if (!safeData.length || total <= 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-slate-800/40 bg-slate-950/20"
        style={{ height }}
      >
        <span className="text-sm text-additional-400">{emptyText}</span>
      </div>
    );
  }

  const legendItems = useMemo(
    () => safeData.map((d) => ({ id: d.id, label: d.label, color: d.color })),
    [safeData],
  );

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    datum: PieDatum;
    percent: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "pie-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          // center inside plot area
          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight / 2;

          const radius = Math.max(10, Math.min(innerWidth, innerHeight) / 2);
          const innerRadius = radius * Math.max(0, Math.min(0.95, innerRadiusRatio));

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={cx} top={cy} onMouseLeave={hideTooltip}>
                  <Pie<PieDatum>
                    data={safeData}
                    pieValue={(d) => d.value}
                    outerRadius={radius}
                    innerRadius={innerRadius}
                    padAngle={padAngle}
                  >
                    {(pie) =>
                      pie.arcs.map((arc) => {
                        const d = arc.data;
                        const path = pie.path(arc) ?? "";
                        const percent = total > 0 ? d.value / total : 0;

                        return (
                          <path
                            key={d.id}
                            d={path}
                            fill={d.color}
                            stroke="rgba(148,163,184,0.25)"
                            strokeWidth={1}
                            onMouseMove={(e) => {
                              const svg = e.currentTarget.ownerSVGElement;
                              const p = svg ? localPoint(svg, e) : null;
                              if (!p) return;

                              showTooltip({
                                tooltipData: { datum: d, percent },
                                tooltipLeft: p.x + 12,
                                tooltipTop: p.y + 12,
                              });
                            }}
                          />
                        );
                      })
                    }
                  </Pie>

                  {/* donut center label */}
                  {innerRadius > 0 ? (
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={theme.label ?? "#e2e8f0"}
                      fontSize={12}
                      style={{ pointerEvents: "none" }}
                    >
                      {valueFormat(total)}
                    </text>
                  ) : null}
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
                    <div className="font-medium">{tooltipData.datum.label}</div>
                    <div className="opacity-90">
                      {valueFormat(tooltipData.datum.value)}{" "}
                      <span className="opacity-70">
                        ({(tooltipData.percent * 100).toFixed(1)}%)
                      </span>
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
