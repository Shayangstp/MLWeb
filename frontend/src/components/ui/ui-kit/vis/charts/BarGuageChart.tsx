import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { scaleBand, scaleLinear } from "@visx/scale";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type BarGaugeDatum = {
  id: string;
  label: string;
  value: number;
  max?: number;
  color?: string;
  segments?: { id: string; label: string; value: number; color: string }[];
};

type Variant = "solid" | "gradient" | "stacked";

type Props = {
  data: BarGaugeDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  max?: number;

  barWidth?: number;
  radius?: number;

  variant?: Variant;
  trackColor?: string;
  solidColor?: string;

  gradientStops?: { offset: number; color: string; opacity?: number }[];

  showTopLabel?: boolean;
  topLabelFormat?: (pct: number) => string;

  showValueLabel?: boolean;
  valueLabelFormat?: (v: number) => string;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 340;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const BarGaugeChart: React.FC<Props> = ({
  data,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 40, left: 16 },

  max = 100,

  barWidth = 18,
  radius = 1,

  variant = "solid",
  trackColor = "var(--additional-200)",
  solidColor = "var(--primary-500)",

  gradientStops = [
    { offset: 0, color: "var(--success-500)" },
    { offset: 0.5, color: "var(--warning-500)" },
    { offset: 1, color: "var(--error-500)" },
  ],

  showTopLabel = true,
  topLabelFormat = (pct) => `${Math.round(pct)}%`,

  showValueLabel = true,
  valueLabelFormat = (v) => `${d3Format(",")(v)}`,

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const cleaned = useMemo(
    () =>
      (data ?? [])
        .map((d) => ({ ...d, value: Number(d.value ?? 0) }))
        .filter((d) => Number.isFinite(d.value)),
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

  const legendItems = useMemo(() => {
    if (!showLegend) return [];
    if (variant === "stacked") {
      // collect unique segment ids
      const map = new Map<string, { id: string; label: string; color: string }>();
      cleaned.forEach((d) => {
        (d.segments ?? []).forEach((s) => {
          if (!map.has(s.id)) map.set(s.id, { id: s.id, label: s.label, color: s.color });
        });
      });
      return Array.from(map.values());
    }
    return [{ id: "value", label: "Item", color: solidColor }];
  }, [cleaned, showLegend, solidColor, variant]);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    label: string;
    value: number;
    max: number;
    pct: number;
    segments?: { label: string; value: number; color: string }[];
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "bar-gauge"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const xScale = scaleBand<string>({
            domain: cleaned.map((d) => d.label),
            range: [0, xMax],
            padding: 0.35,
            round: true,
          });

          const clipId = `clip-bar-gauge-${cleaned.length}`;

          // gradient id
          const gradId = `barGaugeGrad-${cleaned.length}`;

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

                  {/* for rounding the filled area cleanly */}
                  <clipPath id={clipId}>
                    <rect x={0} y={0} width={xMax} height={yMax} rx={0} />
                  </clipPath>
                </defs>

                <Group left={margin.left} top={margin.top} onMouseLeave={hideTooltip}>
                  {cleaned.map((d) => {
                    const x0 = xScale(d.label);
                    if (x0 == null) return null;

                    const bandW = xScale.bandwidth();
                    const w = Math.min(barWidth, bandW);
                    const left = x0 + bandW / 2 - w / 2;

                    const localMax = Number.isFinite(d.max) ? (d.max as number) : max;
                    const safeMax = localMax > 0 ? localMax : 1;

                    const v = clamp(d.value, 0, safeMax);
                    const pct = (v / safeMax) * 100;

                    const yScale = scaleLinear<number>({
                      domain: [0, safeMax],
                      range: [yMax, 0],
                      nice: false,
                    });

                    const yVal = yScale(v);
                    const fillH = yMax - yVal;

                    const onMove = (e: React.MouseEvent<any, MouseEvent>) => {
                      const svg = (e.currentTarget as any).ownerSVGElement;
                      const p = svg ? localPoint(svg, e) : null;
                      if (!p) return;

                      showTooltip({
                        tooltipData: {
                          label: d.label,
                          value: v,
                          max: safeMax,
                          pct,
                          segments: d.segments?.map((s) => ({
                            label: s.label,
                            value: s.value,
                            color: s.color,
                          })),
                        },
                        tooltipLeft: p.x + 12,
                        tooltipTop: p.y + 12,
                      });
                    };

                    return (
                      <g key={d.id}>
                        {/* top labels */}
                        {showTopLabel && (
                          <text
                            x={x0 + bandW / 2}
                            y={-4}
                            textAnchor="middle"
                            dominantBaseline="ideographic"
                            fill={theme.label ?? "#94a3b8"}
                            fontSize={10}
                            fontWeight={600}
                            style={{ pointerEvents: "none" }}
                          >
                            {topLabelFormat(pct)}
                          </text>
                        )}

                        {showValueLabel && (
                          <text
                            x={x0 + bandW / 2}
                            y={10}
                            textAnchor="middle"
                            dominantBaseline="hanging"
                            fill={theme.label ?? "#94a3b8"}
                            fontSize={9}
                            style={{ pointerEvents: "none", opacity: 0.85 }}
                          >
                            {valueLabelFormat(v)}
                          </text>
                        )}

                        {/* track capsule */}
                        <rect
                          x={left}
                          y={24}
                          width={w}
                          height={yMax - 24}
                          rx={radius}
                          fill={trackColor}
                        />

                        {/* value fill */}
                        {variant !== "stacked" ? (
                          <rect
                            x={left}
                            y={24 + yVal}
                            width={w}
                            height={Math.max(0, fillH)}
                            rx={radius}
                            fill={
                              variant === "gradient" ? `url(#${gradId})` : (d.color ?? solidColor)
                            }
                            clipPath={`url(#${clipId})`}
                          />
                        ) : (
                          // stacked segments
                          (() => {
                            const segs = d.segments ?? [];
                            // const total = segs.reduce((acc, s) => acc + (s.value ?? 0), 0) || 1;

                            let yCursor = 24 + yMax;
                            return (
                              <g>
                                {segs.map((s) => {
                                  const sv = clamp(s.value ?? 0, 0, safeMax);
                                  const h = (sv / safeMax) * (yMax - 24);
                                  yCursor -= h;

                                  return (
                                    <rect
                                      key={s.id}
                                      x={left}
                                      y={yCursor}
                                      width={w}
                                      height={Math.max(0, h)}
                                      rx={radius}
                                      fill={s.color}
                                      opacity={0.95}
                                    />
                                  );
                                })}
                              </g>
                            );
                          })()
                        )}

                        {/* x label */}
                        <text
                          x={x0 + bandW / 2}
                          y={yMax + 14}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={theme.label ?? "#94a3b8"}
                          fontSize={10}
                          style={{ pointerEvents: "none" }}
                        >
                          {d.label}
                        </text>

                        {/* hover area */}
                        <rect
                          x={x0}
                          y={0}
                          width={bandW}
                          height={yMax + 20}
                          fill="transparent"
                          onMouseMove={onMove}
                        />
                      </g>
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
                    <div className="font-medium">{tooltipData.label}</div>
                    <div className="opacity-90">
                      {valueLabelFormat(tooltipData.value)}{" "}
                      <span className="opacity-70">({topLabelFormat(tooltipData.pct)})</span>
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
                            <span>{valueLabelFormat(s.value)}</span>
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

      {showLegend && legendItems?.length ? (
        <div className="mb-2 flex justify-center items-center">
          <Legend items={legendItems} theme={theme} />
        </div>
      ) : null}
    </div>
  );
};
