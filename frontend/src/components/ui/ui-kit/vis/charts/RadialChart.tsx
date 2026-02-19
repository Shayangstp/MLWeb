import React, { Fragment, useMemo } from "react";
import { Group } from "@visx/group";
import { arc as d3Arc } from "d3-shape";
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip";
import { localPoint } from "@visx/event";
import { format as d3Format } from "d3-format";

import type { ChartTheme, ChartMargin, ChartAction } from "../types";
import { defaultChartTheme } from "../theme";
import { ChartContainer, type ChartContainerRenderArgs } from "../ChartContainer";
import Legend from "../Legend";

export type RadialRingDatum = {
  id: string;
  label: string;
  value: number; // 0..max
  color: string;
};

type Props = {
  data: RadialRingDatum[];
  label?: string;

  height?: number;
  margin?: ChartMargin;

  min?: number;
  max?: number;

  thickness?: number;
  gap?: number;
  trackColor?: string;

  rounded?: boolean;

  startAngleDeg?: number;

  valueFormat?: (v: number) => string;

  theme?: ChartTheme;
  showLegend?: boolean;

  emptyText?: string;

  actionsEnabled?: Partial<Record<ChartAction, boolean>>;
};

const DEFAULT_HEIGHT = 320;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const RadialRingChart: React.FC<Props> = ({
  data,
  label,

  height = DEFAULT_HEIGHT,
  margin = { top: 16, right: 16, bottom: 16, left: 16 },

  min = 0,
  max = 100,

  thickness = 10,
  gap = 6,
  trackColor = "rgba(148,163,184,0.18)",

  // rounded = true,
  startAngleDeg = -90,

  valueFormat = (v) => d3Format(",")(v),

  theme = defaultChartTheme,
  showLegend = true,

  emptyText = "No data",
  actionsEnabled,
}) => {
  const safeMax = max > min ? max : min + 1;

  const cleaned = useMemo(
    () =>
      (data ?? [])
        .map((d) => ({
          ...d,
          value: clamp(Number(d.value ?? 0), min, safeMax),
        }))
        .filter((d) => d.id),
    [data, min, safeMax],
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

  const { tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<{
    datum: RadialRingDatum;
    pct: number;
  }>();

  const startAngle = (startAngleDeg * Math.PI) / 180;
  const endAngle = startAngle + Math.PI * 2;

  return (
    <div className="relative">
      <ChartContainer
        height={height}
        title={label}
        filename={label ?? "radial-chart"}
        margin={margin}
        {...(actionsEnabled ? { enabled: actionsEnabled } : {})}
        className="w-full"
      >
        {(args: ChartContainerRenderArgs) => {
          const { width, innerWidth, innerHeight, margin, svgRef, svgHeight } = args;

          const cx = margin.left + innerWidth / 2;
          const cy = margin.top + innerHeight / 2;

          const outerRadius = Math.max(10, Math.min(innerWidth, innerHeight) / 2);

          // total required radius for all rings
          const totalThickness = cleaned.length * thickness + (cleaned.length - 1) * gap;

          // start from outer edge inward (like screenshot)
          const outerStart = outerRadius;
          const innerLimit = outerRadius - totalThickness;

          // if too small, shrink thickness/gap a bit
          const shrink = innerLimit < 6 ? (outerRadius - 6) / Math.max(1, totalThickness) : 1;

          const t = thickness * shrink;
          const g = gap * shrink;

          // arc generator factory
          const makeArc = (r0: number, r1: number) => d3Arc().innerRadius(r0).outerRadius(r1);

          return (
            <Fragment>
              <svg
                ref={svgRef}
                width={width}
                height={svgHeight}
                style={{ background: theme.background }}
              >
                <Group left={cx} top={cy} onMouseLeave={hideTooltip}>
                  {cleaned.map((d, i) => {
                    // outer → inner rings
                    const rOuter = outerStart - i * (t + g);
                    const rInner = rOuter - t;

                    const pct = (d.value - min) / (safeMax - min);
                    const valAngle = startAngle + pct * (endAngle - startAngle);

                    const arcTrack = makeArc(rInner, rOuter);
                    const arcValue = makeArc(rInner, rOuter);

                    // const trackPath = arcTrack({ startAngle, endAngle }) ?? "";
                    // const valuePath = arcValue({ startAngle, endAngle: valAngle }) ?? "";
                    const trackPath =
                      arcTrack({
                        startAngle,
                        endAngle,
                        innerRadius: rInner,
                        outerRadius: rOuter,
                      }) ?? "";

                    const valuePath =
                      arcValue({
                        startAngle,
                        endAngle: valAngle,
                        innerRadius: rInner,
                        outerRadius: rOuter,
                      }) ?? "";

                    // optional end-cap circle for “rounded ends” look
                    // const capR = rounded ? t / 2 : 0;
                    // const rMid = (rInner + rOuter) / 2;
                    // const capX = rMid * Math.cos(valAngle);
                    // const capY = rMid * Math.sin(valAngle);

                    const onMove = (e: React.MouseEvent<any, MouseEvent>) => {
                      const svg = (e.currentTarget as any).ownerSVGElement;
                      const p = svg ? localPoint(svg, e) : null;
                      if (!p) return;

                      showTooltip({
                        tooltipData: { datum: d, pct },
                        tooltipLeft: p.x + 12,
                        tooltipTop: p.y + 12,
                      });
                    };

                    return (
                      <g key={d.id}>
                        {/* track */}
                        <path d={trackPath} fill={trackColor} opacity={1} />

                        {/* value */}
                        <path d={valuePath} fill={d.color} opacity={1} onMouseMove={onMove} />

                        {/* larger hover target */}
                        <path d={trackPath} fill="transparent" onMouseMove={onMove} />
                      </g>
                    );
                  })}

                  {/* center hole (optional look like screenshot) */}
                  <circle
                    r={Math.max(6, outerRadius - cleaned.length * (t + g) - 8)}
                    fill={theme.background ?? "#0b1220"}
                    opacity={1}
                  />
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
                      <span className="opacity-70">({(tooltipData.pct * 100).toFixed(0)}%)</span>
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
