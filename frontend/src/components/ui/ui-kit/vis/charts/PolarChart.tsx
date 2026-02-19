import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { arc as d3Arc } from "d3-shape";
import { scaleBand, scaleLinear } from "@visx/scale";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type PolarPoint = {
  angleLabel: string;
  value: number;
};

export type PolarSeries = {
  id: string;
  label: string;
  color: string;
  data: PolarPoint[];
};

type Props = {
  series: PolarSeries[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  innerRadiusRatio?: number;

  radialTicks?: number;

  barPadding?: number;

  rounded?: boolean;

  valueFormat?: (v: number) => string;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;
  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 360;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const PolarChart: React.FC<Props> = ({
  series,
  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  innerRadiusRatio = 0.28,
  radialTicks = 4,
  barPadding = 0.12,
  rounded = false,

  valueFormat = (v) => d3Format(",")(v),

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",
  actionsEnabled,
}) => {
  const cleaned = useMemo(() => (series ?? []).filter((s) => s.data?.length), [series]);

  const angleDomain = useMemo(() => {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const s of cleaned) {
      for (const p of s.data) {
        if (!seen.has(p.angleLabel)) {
          seen.add(p.angleLabel);
          out.push(p.angleLabel);
        }
      }
    }
    return out;
  }, [cleaned]);

  const maxValue = useMemo(() => {
    const vals = cleaned.flatMap((s) => s.data.map((p) => p.value ?? 0));
    return Math.max(1, ...vals);
  }, [cleaned]);

  if (!cleaned.length || !angleDomain.length) {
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
    () => cleaned.map((s) => ({ id: s.id, label: s.label, color: s.color })),
    [cleaned],
  );

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    angleLabel: string;
    seriesId: string;
    value: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "polar-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight / 2;

          const outerRadius = Math.max(10, Math.min(innerWidth, innerHeight) / 2);
          const innerRadius = outerRadius * clamp(innerRadiusRatio, 0, 0.8);

          // angle scale (full circle, start at top)
          const aScale = scaleBand<string>({
            domain: angleDomain,
            range: [0, Math.PI * 2],
            padding: clamp(barPadding, 0, 0.5),
          });

          // radius scale (value -> radius)
          const rScale = scaleLinear<number>({
            domain: [0, maxValue],
            range: [innerRadius, outerRadius],
            nice: true,
          });

          const arcGen = d3Arc();

          // grid ticks
          const tickVals = Array.from({ length: radialTicks }, (_, i) =>
            Math.round(((i + 1) * maxValue) / radialTicks),
          );

          const angleCenter = (k: string) => (aScale(k) ?? 0) + aScale.bandwidth() / 2;

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={cx} top={cy} onMouseLeave={hideTooltip}>
                  {/* radial grid circles */}
                  {tickVals.map((tv) => {
                    const rr = rScale(tv);
                    return (
                      <circle
                        key={`grid-${tv}`}
                        r={rr}
                        fill="none"
                        stroke={theme.grid}
                        strokeOpacity={0.7}
                        strokeWidth={1}
                      />
                    );
                  })}

                  {/* radial spokes labels */}
                  {angleDomain.map((k) => {
                    const a = angleCenter(k);
                    const x = Math.cos(a - Math.PI / 2) * outerRadius;
                    const y = Math.sin(a - Math.PI / 2) * outerRadius;

                    const lx = Math.cos(a - Math.PI / 2) * (outerRadius + 14);
                    const ly = Math.sin(a - Math.PI / 2) * (outerRadius + 14);

                    return (
                      <g key={`spoke-${k}`}>
                        <line
                          x1={Math.cos(a - Math.PI / 2) * innerRadius}
                          y1={Math.sin(a - Math.PI / 2) * innerRadius}
                          x2={x}
                          y2={y}
                          stroke={theme.grid}
                          strokeOpacity={0.6}
                          strokeWidth={1}
                        />
                        <text
                          x={lx}
                          y={ly}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={theme.label}
                          fontSize={10}
                          style={{ pointerEvents: "none" }}
                        >
                          {k}
                        </text>
                      </g>
                    );
                  })}

                  {/* radius labels  */}
                  {tickVals.map((tv) => (
                    <text
                      key={`rlabel-${tv}`}
                      x={6}
                      y={-rScale(tv)}
                      fill={theme.label}
                      fontSize={9}
                      opacity={0.75}
                      style={{ pointerEvents: "none" }}
                    >
                      {valueFormat(tv)}
                    </text>
                  ))}

                  {/* bars */}
                  {cleaned.map((s) => {
                    const map = new Map(s.data.map((p) => [p.angleLabel, p.value ?? 0]));

                    return (
                      <g key={s.id}>
                        {angleDomain.map((k) => {
                          const v = map.get(k) ?? 0;
                          const a0 = (aScale(k) ?? 0) - Math.PI / 2;
                          const a1 = a0 + aScale.bandwidth();

                          const r1 = rScale(v);

                          const d = arcGen({
                            innerRadius,
                            outerRadius: r1,
                            startAngle: a0,
                            endAngle: a1,
                          });

                          if (!d) return null;

                          return (
                            <path
                              key={`${s.id}-${k}`}
                              d={d}
                              fill={s.color}
                              opacity={0.95}
                              stroke={rounded ? "rgba(148,163,184,0.18)" : "none"}
                              strokeWidth={rounded ? 1 : 0}
                              onMouseMove={(e) => {
                                const svg = (e.currentTarget as any).ownerSVGElement;
                                const p = svg ? localPoint(svg, e) : null;
                                if (!p) return;

                                showTooltip({
                                  tooltipData: { angleLabel: k, seriesId: s.id, value: v },
                                  tooltipLeft: p.x + 12,
                                  tooltipTop: p.y + 12,
                                });
                              }}
                            />
                          );
                        })}
                      </g>
                    );
                  })}

                  <circle r={innerRadius - 4} fill={theme.background ?? "#0b1220"} opacity={1} />

                  {/* center label */}
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={theme.label ?? "#e2e8f0"}
                    fontSize={12}
                    fontWeight={600}
                    style={{ pointerEvents: "none" }}
                  >
                    {valueFormat(maxValue)}
                  </text>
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
                    <div className="font-medium">{tooltipData.angleLabel}</div>
                    <div className="opacity-90">
                      {legendItems.find((x) => x.id === tooltipData.seriesId)?.label ??
                        tooltipData.seriesId}
                      : {valueFormat(tooltipData.value)}
                    </div>
                  </div>
                </TooltipWithBounds>
              )}
            </Fragment>
          );
        }}
      </ChartContainer>

      {showLegend && legendItems?.length && showLegend ? (
        <div className="mb-2 flex justify-center items-center">
          <Legend items={legendItems} theme={theme} />
        </div>
      ) : null}
    </div>
  );
};
