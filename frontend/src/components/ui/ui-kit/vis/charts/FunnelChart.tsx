import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type FunnelStep = {
  id: string;
  label: string;
  value: number;
  color: string;
};

type Props = {
  data: FunnelStep[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  topWidthRatio?: number;
  bottomWidthRatio?: number;

  gap?: number;

  radius?: number;

  valueFormat?: (v: number) => string;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function trapezoidPath(cx: number, y: number, topW: number, botW: number, h: number, r: number) {
  // center aligned
  const x1 = cx - topW / 2;
  const x2 = cx + topW / 2;
  const x3 = cx + botW / 2;
  const x4 = cx - botW / 2;

  // simple rounded corners
  const rr = Math.max(0, Math.min(r, Math.min(topW, botW) / 8, h / 2));

  // if radius is 0, keep it straight
  if (rr === 0) {
    return `M ${x1} ${y}
            L ${x2} ${y}
            L ${x3} ${y + h}
            L ${x4} ${y + h}
            Z`;
  }

  // rounded top corners only slightly rounded bottom corners
  return `
    M ${x1 + rr} ${y}
    L ${x2 - rr} ${y}
    Q ${x2} ${y} ${x2} ${y + rr}
    L ${x3} ${y + h - rr}
    Q ${x3} ${y + h} ${x3 - rr} ${y + h}
    L ${x4 + rr} ${y + h}
    Q ${x4} ${y + h} ${x4} ${y + h - rr}
    L ${x1} ${y + rr}
    Q ${x1} ${y} ${x1 + rr} ${y}
    Z
  `;
}

export const FunnelChart: React.FC<Props> = ({
  data,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  topWidthRatio = 0.92,
  bottomWidthRatio = 0.25,

  gap = 6,
  radius = 10,

  valueFormat = (v) => d3Format(",")(v),

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",

  actionsEnabled,
}) => {
  const cleaned = useMemo(
    () =>
      (data ?? [])
        .map((d) => ({ ...d, value: Number(d.value ?? 0) }))
        .filter((d) => Number.isFinite(d.value) && d.value >= 0),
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

  const legendItems = useMemo(
    () => cleaned.map((d) => ({ id: d.id, label: d.label, color: d.color })),
    [cleaned],
  );

  const maxValue = useMemo(() => Math.max(1, ...cleaned.map((d) => d.value)), [cleaned]);

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    step: FunnelStep;
    pct: number;
  }>();

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "funnel-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const xMax = innerWidth;
          const yMax = innerHeight;

          const cx = margin.left + xMax / 2;

          // compute step heights
          const n = cleaned.length;
          const totalGap = gap * (n - 1);
          const stepH = Math.max(10, (yMax - totalGap) / n);

          // width range
          const topW = xMax * clamp(topWidthRatio, 0.1, 1);
          const botW = xMax * clamp(bottomWidthRatio, 0.05, 1);

          // width per step based on value proportion (like BI funnels)
          const wByValue = (v: number) => {
            const t = v / maxValue; // 0..1
            return botW + t * (topW - botW);
          };

          // precompute widths
          const widths = cleaned.map((s) => wByValue(s.value));

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={0} top={0} onMouseLeave={hideTooltip}>
                  {cleaned.map((step, i) => {
                    const y = margin.top + i * (stepH + gap);

                    const thisW = widths[i];
                    const nextW = i < widths.length - 1 ? widths[i + 1] : botW;

                    const d = trapezoidPath(cx, y, thisW, nextW, stepH, radius);

                    const pct = step.value / maxValue;

                    const onMove = (e: React.MouseEvent<any, MouseEvent>) => {
                      const svg = (e.currentTarget as any).ownerSVGElement;
                      const p = svg ? localPoint(svg, e) : null;
                      if (!p) return;

                      showTooltip({
                        tooltipData: { step, pct },
                        tooltipLeft: p.x + 12,
                        tooltipTop: p.y + 12,
                      });
                    };

                    // text position (center of step)
                    const textY = y + stepH / 2;

                    return (
                      <g key={step.id}>
                        <path
                          d={d}
                          fill={step.color}
                          opacity={0.95}
                          stroke="rgba(148,163,184,0.20)"
                          strokeWidth={1}
                          onMouseMove={onMove}
                        />

                        {/* label + value inside */}
                        <text
                          x={cx}
                          y={textY - 6}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="rgba(255,255,255,0.92)"
                          fontSize={11}
                          fontWeight={600}
                          style={{ pointerEvents: "none" }}
                        >
                          {step.label}
                        </text>
                        <text
                          x={cx}
                          y={textY + 10}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="rgba(255,255,255,0.80)"
                          fontSize={10}
                          style={{ pointerEvents: "none" }}
                        >
                          {valueFormat(step.value)}
                        </text>

                        {/* hover area */}
                        <path d={d} fill="transparent" onMouseMove={onMove} />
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
                    <div className="font-medium">{tooltipData.step.label}</div>
                    <div className="opacity-90">
                      {valueFormat(tooltipData.step.value)}{" "}
                      <span className="opacity-70">
                        ({(tooltipData.pct * 100).toFixed(0)}% of top)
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
