import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { scaleLinear } from "@visx/scale";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type RadialBarDatum = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type Props = {
  data: RadialBarDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  valueFormat?: (v: number) => string;

  innerRadiusRatio?: number;

  barThickness?: number;

  barSpacing?: number;

  rounded?: boolean;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

export const RadialBarChart: React.FC<Props> = ({
  data,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  valueFormat = (v) => d3Format(",")(v),

  innerRadiusRatio = 0.35,
  barThickness = 12,
  // barSpacing = 4,
  rounded = true,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const safeData = useMemo(() => (data ?? []).filter((d) => (d.value ?? 0) > 0), [data]);

  const maxValue = useMemo(() => Math.max(1, ...safeData.map((d) => d.value ?? 0)), [safeData]);

  if (!safeData.length) {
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
    datum: RadialBarDatum;
    pct: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "radial-bar-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight / 2;

          const radius = Math.max(10, Math.min(innerWidth, innerHeight) / 2);
          const innerR = radius * Math.max(0, Math.min(0.9, innerRadiusRatio));

          // Calculate available space for bars
          const availableRadius = radius - innerR;
          // const totalBarsWidth =
          // safeData.length * barThickness + (safeData.length - 1) * barSpacing;
          // const startRadius = innerR + (availableRadius - totalBarsWidth) / 2;

          const rScale = scaleLinear<number>({
            domain: [0, maxValue],
            range: [0, availableRadius * 0.8],
            nice: true,
          });

          // Calculate angle step for even distribution
          const totalAngle = Math.PI * 2;
          const angleStep = totalAngle / Math.max(safeData.length, 1);

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={cx} top={cy} onMouseLeave={hideTooltip}>
                  {/* background circles for reference */}
                  <circle
                    cx={0}
                    cy={0}
                    r={innerR}
                    fill="none"
                    stroke="rgba(148,163,184,0.1)"
                    strokeWidth={1}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={radius}
                    fill="none"
                    stroke="rgba(148,163,184,0.1)"
                    strokeWidth={1}
                  />

                  {/* radial bars */}
                  {safeData.map((d, i) => {
                    const angle = i * angleStep - Math.PI / 2;
                    const barLength = rScale(d.value);
                    const pct = d.value / maxValue;

                    // Calculate bar position
                    const x1 = Math.cos(angle) * innerR;
                    const y1 = Math.sin(angle) * innerR;
                    const x2 = Math.cos(angle) * (innerR + barLength);
                    const y2 = Math.sin(angle) * (innerR + barLength);

                    return (
                      <line
                        key={d.id}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={d.color}
                        strokeWidth={barThickness}
                        strokeLinecap={rounded ? "round" : "butt"}
                        onMouseMove={(e) => {
                          const svg = e.currentTarget.ownerSVGElement;
                          const p = svg ? localPoint(svg, e) : null;
                          if (!p) return;

                          showTooltip({
                            tooltipData: { datum: d, pct },
                            tooltipLeft: p.x + 12,
                            tooltipTop: p.y + 12,
                          });
                        }}
                        style={{ cursor: "pointer" }}
                      />
                    );
                  })}

                  {/* Center value display */}
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={theme.label ?? "#e2e8f0"}
                    fontSize={16}
                    fontWeight={600}
                    style={{ pointerEvents: "none" }}
                  >
                    {safeData.length}
                  </text>
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    y={16}
                    fill={theme.label ?? "#94a3b8"}
                    fontSize={10}
                    style={{ pointerEvents: "none", opacity: 0.8 }}
                  >
                    Items
                  </text>

                  {/* Value labels around the outside */}
                  {safeData.map((d, i) => {
                    const angle = i * angleStep - Math.PI / 2;
                    const labelRadius = radius + 20;
                    const x = Math.cos(angle) * labelRadius;
                    const y = Math.sin(angle) * labelRadius;

                    // Adjust text anchor based on position
                    let textAnchor: "start" | "middle" | "end" = "middle";
                    if (x > 5) textAnchor = "start";
                    else if (x < -5) textAnchor = "end";

                    return (
                      <text
                        key={`label-${d.id}`}
                        x={x}
                        y={y}
                        textAnchor={textAnchor}
                        dominantBaseline="middle"
                        fill={theme.label ?? "#94a3b8"}
                        fontSize={9}
                        style={{ pointerEvents: "none", opacity: 0.8 }}
                      >
                        {valueFormat(d.value)}
                      </text>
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
                    <div className="font-medium">{tooltipData.datum.label}</div>
                    <div className="opacity-90">
                      {valueFormat(tooltipData.datum.value)}{" "}
                      <span className="opacity-70">
                        ({(tooltipData.pct * 100).toFixed(0)}% of max)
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
