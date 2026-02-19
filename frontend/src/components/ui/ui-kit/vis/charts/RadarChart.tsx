import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { Circle } from "@visx/shape";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type RadarAxis = {
  id: string;
  label: string;
};

export type RadarSeries = {
  id: string;
  label: string;
  color: string;
  values: Record<string, number>;
};

type Props = {
  axes: RadarAxis[];
  series: RadarSeries[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  maxValue?: number;
  levels?: number;

  showGrid?: boolean;
  showAxes?: boolean;
  showDots?: boolean;

  fillOpacity?: number;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;
  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

export const RadarChart: React.FC<Props> = ({
  axes,
  series,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  valueFormat = (v) => d3Format(",")(v),

  maxValue,
  levels = 5,

  showGrid = true,
  showAxes = true,
  showDots = true,

  fillOpacity = 0.16,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const hasData = Boolean(axes?.length && series?.length);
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

  const axisIds = useMemo(() => axes.map((a) => a.id), [axes]);

  const computedMax = useMemo(() => {
    const vals: number[] = [];
    for (const s of series) {
      for (const id of axisIds) vals.push(s.values[id] ?? 0);
    }
    return Math.max(1, ...vals);
  }, [series, axisIds]);

  const max = maxValue ?? computedMax;

  const legendItems = useMemo(
    () => series.map((s) => ({ id: s.id, label: s.label, color: s.color })),
    [series],
  );

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    axisLabel: string;
    seriesLabel: string;
    value: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "radar-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight / 2;

          const radius = Math.max(10, Math.min(innerWidth, innerHeight) / 2);

          const angleStep = (Math.PI * 2) / axes.length;
          const startAngle = -Math.PI / 2;

          // precompute axis endpoints (outer ring) + label positions
          const axisPoints = axes.map((a, i) => {
            const ang = startAngle + i * angleStep;
            const pOuter = polarToCartesian(cx, cy, radius, ang);
            const pLabel = polarToCartesian(cx, cy, radius + 14, ang);

            const anchor =
              Math.abs(Math.cos(ang)) < 0.3 ? "middle" : Math.cos(ang) > 0 ? "start" : "end";

            return { axis: a, ang, pOuter, pLabel, anchor };
          });

          // ring polygons
          const rings = Array.from({ length: levels }, (_, i) => (i + 1) / levels);

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group onMouseLeave={hideTooltip}>
                  {/* grid rings */}
                  {showGrid &&
                    rings.map((t, idx) => {
                      const r = radius * t;
                      const pts = axisPoints.map(({ ang }) => polarToCartesian(cx, cy, r, ang));
                      const path = `M ${pts[0].x} ${pts[0].y} ${pts
                        .slice(1)
                        .map((p) => `L ${p.x} ${p.y}`)
                        .join(" ")} Z`;

                      return (
                        <path
                          key={`ring-${idx}`}
                          d={path}
                          fill="none"
                          stroke={theme.grid}
                          strokeWidth={1}
                        />
                      );
                    })}

                  {/* axes lines labels */}
                  {showAxes &&
                    axisPoints.map(({ axis, pOuter, pLabel, anchor }) => (
                      <Fragment key={axis.id}>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={pOuter.x}
                          y2={pOuter.y}
                          stroke={theme.axis}
                          strokeWidth={1}
                        />
                        <text
                          x={pLabel.x}
                          y={pLabel.y}
                          textAnchor={anchor as any}
                          dominantBaseline="middle"
                          fill={theme.label}
                          fontSize={11}
                        >
                          {axis.label}
                        </text>
                      </Fragment>
                    ))}

                  {/* series polygons */}
                  {series.map((s) => {
                    const points = axisPoints.map(({ axis, ang }) => {
                      const v = Math.max(0, Math.min(max, s.values[axis.id] ?? 0));
                      const r = radius * (v / max);
                      return { ...polarToCartesian(cx, cy, r, ang), axisId: axis.id, value: v };
                    });

                    const path = `M ${points[0].x} ${points[0].y} ${points
                      .slice(1)
                      .map((p) => `L ${p.x} ${p.y}`)
                      .join(" ")} Z`;

                    return (
                      <Fragment key={s.id}>
                        <path
                          d={path}
                          fill={s.color}
                          fillOpacity={fillOpacity}
                          stroke={s.color}
                          strokeWidth={2}
                        />

                        {showDots &&
                          points.map((p) => (
                            <Circle
                              key={`${s.id}-${p.axisId}`}
                              cx={p.x}
                              cy={p.y}
                              r={3}
                              fill={theme.background ?? "#0b1220"}
                              stroke={s.color}
                              strokeWidth={2}
                              onMouseMove={(e) => {
                                const svg = e.currentTarget.ownerSVGElement;
                                const lp = svg ? localPoint(svg, e) : null;
                                if (!lp) return;

                                const axisLabel =
                                  axes.find((ax) => ax.id === p.axisId)?.label ?? p.axisId;

                                showTooltip({
                                  tooltipData: {
                                    axisLabel,
                                    seriesLabel: s.label,
                                    value: p.value,
                                  },
                                  tooltipLeft: lp.x + 12,
                                  tooltipTop: lp.y + 12,
                                });
                              }}
                            />
                          ))}
                      </Fragment>
                    );
                  })}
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
                    <div className="font-medium">{tooltipData.axisLabel}</div>
                    <div className="opacity-90">
                      {tooltipData.seriesLabel}: {valueFormat(tooltipData.value)}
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
