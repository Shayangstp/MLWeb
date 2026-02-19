import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { Pie } from "@visx/shape";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";
import { arc as d3Arc } from "d3-shape";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";

type Variant = "solid" | "gradient" | "stacked";

export type GaugeSegment = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type Props = {
  value: number;
  min?: number;
  max?: number;

  label?: string;
  height?: number;
  margin?: ChartMargin;

  thickness?: number;
  cornerRadius?: number;
  showNeedle?: boolean;

  // variants
  variant?: Variant;
  solidColor?: string;
  trackColor?: string;

  gradientStops?: { offset: number; color: string; opacity?: number }[];

  // stacked variant
  segments?: GaugeSegment[];

  valueFormat?: (v: number) => string;
  theme?: ChartTheme;
  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 260;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const GaugeChart: React.FC<Props> = ({
  value,
  min = 0,
  max = 100,

  label,
  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  thickness = 18,
  cornerRadius = 6,
  showNeedle = true,

  variant = "solid",
  solidColor = "var(--primary-500)",
  trackColor = "rgba(148,163,184,0.18)",

  gradientStops = [
    { offset: 0, color: "var(--success-500)" },
    { offset: 0.5, color: "var(--warning-500)" },
    { offset: 1, color: "var(--error-500)" },
  ],

  segments,

  valueFormat = (v) => d3Format(",")(v),
  theme = defaultChartTheme,

  actionsEnabled,
}) => {
  const safeMax = max > min ? max : min + 1;

  // clamp single value (used for needle + solid/gradient fill calc)
  const v = clamp(value, min, safeMax);
  const pct = (v - min) / (safeMax - min);

  const startAngle = -Math.PI / 2;
  const endAngle = Math.PI / 2;
  // const angleRange = endAngle - startAngle;

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    value: number;
    pct: number;
    segments?: { label: string; value: number; color: string }[];
  }>();

  // Build pie data depending on variant
  const arcData = useMemo(() => {
    const range = safeMax - min || 1;

    if (variant !== "stacked") {
      return [
        { id: "filled", label: "filled", value: pct },
        { id: "empty", label: "empty", value: 1 - pct },
      ];
    }

    const segs = (segments ?? [])
      .map((s) => ({ ...s, value: Number(s.value ?? 0) }))
      .filter((s) => Number.isFinite(s.value) && s.value > 0);

    const total = segs.reduce((acc, s) => acc + s.value, 0);
    const clampedTotal = clamp(total, 0, range);

    // normalize each segment to gauge percentage-of-range
    const segPct = segs.map((s) => ({
      ...s,
      pct: clamp(s.value / range, 0, 1),
    }));

    const used = segPct.reduce((acc, s) => acc + s.pct, 0);
    const empty = Math.max(0, 1 - used);

    return [
      ...segPct.map((s) => ({
        id: s.id,
        label: s.label,
        value: s.pct,
        color: s.color,
        rawValue: s.value,
      })),
      {
        id: "empty",
        label: "empty",
        value: empty,
        color: trackColor,
        rawValue: range - clampedTotal,
      },
    ];
  }, [variant, segments, pct, safeMax, min, trackColor]);

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "gauge-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight * 0.95;

          const radius = Math.max(10, Math.min(innerWidth, innerHeight * 1.25) / 2);
          const innerR = Math.max(0, radius - thickness);

          // needle should point to:
          // - solid/gradient: current value pct
          // - stacked: total segments pct (i.e., how much is filled)
          const needlePct =
            variant === "stacked"
              ? clamp(
                  arcData.reduce((acc, d) => (d.id === "empty" ? acc : acc + d.value), 0),
                  0,
                  1,
                )
              : pct;

          const needleDeg = needlePct * 180 - 90;

          const gradId = `gaugeGrad-${Math.round(innerWidth)}-${Math.round(innerHeight)}-${arcData.length}`;

          // Arc generators: filled parts rounded, empty part flat (nice look)
          const filledArcGenerator = d3Arc()
            .innerRadius(innerR)
            .outerRadius(radius)
            .cornerRadius(cornerRadius);

          const emptyArcGenerator = d3Arc().innerRadius(innerR).outerRadius(radius).cornerRadius(0);

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <defs>
                  <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
                    {gradientStops.map((s, i) => (
                      <stop
                        key={i}
                        offset={`${Math.round(s.offset * 100)}%`}
                        stopColor={s.color}
                        stopOpacity={s.opacity ?? 1}
                      />
                    ))}
                  </linearGradient>
                </defs>

                <Group left={cx} top={cy} onMouseLeave={hideTooltip}>
                  <Pie<any>
                    data={arcData}
                    pieValue={(d) => d.value}
                    innerRadius={innerR}
                    outerRadius={radius}
                    startAngle={startAngle}
                    endAngle={endAngle}
                    cornerRadius={0}
                    padAngle={variant === "stacked" ? 0.004 : 0}
                  >
                    {(pie) =>
                      pie.arcs.map((arc, i) => {
                        const datum = arc.data as any;
                        const isEmpty = datum.id === "empty";

                        const fill = isEmpty
                          ? trackColor
                          : variant === "gradient"
                            ? `url(#${gradId})`
                            : variant === "solid"
                              ? solidColor
                              : datum.color;

                        const arcGenerator = isEmpty ? emptyArcGenerator : filledArcGenerator;
                        const path = arcGenerator(arc as any) ?? "";

                        return (
                          <path
                            key={`arc-${datum.id}-${i}`}
                            d={path}
                            fill={fill}
                            stroke="rgba(148,163,184,0.22)"
                            strokeWidth={1}
                            onMouseMove={(e) => {
                              const svg = e.currentTarget.ownerSVGElement;
                              const p = svg ? localPoint(svg, e) : null;
                              if (!p) return;

                              const range = safeMax - min || 1;

                              // Tooltip value:
                              // - solid/gradient: v
                              // - stacked: total used (range * (1 - empty))
                              const usedPct =
                                variant === "stacked"
                                  ? clamp(
                                      arcData.reduce(
                                        (acc, d) => (d.id === "empty" ? acc : acc + d.value),
                                        0,
                                      ),
                                      0,
                                      1,
                                    )
                                  : pct;

                              const totalValue = min + usedPct * range;

                              showTooltip({
                                tooltipData: {
                                  value: variant === "stacked" ? totalValue : v,
                                  pct: usedPct,
                                  segments:
                                    variant === "stacked"
                                      ? arcData
                                          .filter((d: any) => d.id !== "empty")
                                          .map((d: any) => ({
                                            label: d.label,
                                            value: d.rawValue ?? 0,
                                            color: d.color,
                                          }))
                                      : undefined,
                                },
                                tooltipLeft: p.x + 12,
                                tooltipTop: p.y + 12,
                              });
                            }}
                          />
                        );
                      })
                    }
                  </Pie>

                  {/* Needle */}
                  {showNeedle && (
                    <line
                      x1={0}
                      y1={0}
                      x2={0}
                      y2={-(radius - 6)}
                      stroke="rgba(226,232,240,0.95)"
                      strokeWidth={3}
                      strokeLinecap="round"
                      transform={`rotate(${needleDeg})`}
                    />
                  )}

                  {/* center knob */}
                  <circle
                    cx={0}
                    cy={0}
                    r={4}
                    fill="rgba(226,232,240,0.95)"
                    stroke="rgba(15,23,42,0.6)"
                    strokeWidth={1}
                    strokeOpacity={0.2}
                  />

                  {/* Center value */}
                  <text
                    x={0}
                    y={-18}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={theme.label ?? "#e2e8f0"}
                    fontSize={18}
                    fontWeight={600}
                    style={{ pointerEvents: "none" }}
                  >
                    {(needlePct * 100).toFixed(0)}%
                  </text>

                  {/* min/max labels */}
                  <text
                    x={-radius + 2}
                    y={10}
                    textAnchor="start"
                    dominantBaseline="middle"
                    fill={theme.label ?? "#94a3b8"}
                    fontSize={10}
                    style={{ pointerEvents: "none", opacity: 0.8 }}
                  >
                    {valueFormat(min)}
                  </text>
                  <text
                    x={radius - 2}
                    y={10}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill={theme.label ?? "#94a3b8"}
                    fontSize={10}
                    style={{ pointerEvents: "none", opacity: 0.8 }}
                  >
                    {valueFormat(safeMax)}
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
                    <div className="font-medium">{label ?? "Gauge"}</div>

                    <div className="opacity-90">
                      {valueFormat(tooltipData.value)}{" "}
                      <span className="opacity-70">({(tooltipData.pct * 100).toFixed(0)}%)</span>
                    </div>

                    {variant === "stacked" && tooltipData.segments?.length ? (
                      <div className="mt-2 space-y-1 opacity-90">
                        {tooltipData.segments.map((s, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span
                              style={{
                                width: 10,
                                height: 10,
                                background: s.color,
                                borderRadius: 3,
                                display: "inline-block",
                              }}
                            />
                            <span className="opacity-90">{s.label}:</span>
                            <span>{valueFormat(s.value)}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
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
