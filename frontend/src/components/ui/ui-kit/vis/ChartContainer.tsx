import React, { useMemo, useRef } from "react";
import { ParentSize } from "@visx/responsive";
import type { ChartMargin, ChartActionsApi, ChartAction } from "./types";
import { ChartActions } from "./ChartActions";
import { exportSvgToPng } from "./utils/exportSVGtoPNG";
import { defaultChartTheme } from "./theme";
import { cn } from "@/lib/utils";
import { H3 } from "../typography";

export type ChartContainerRenderArgs = {
  width: number;

  // height available for the SVG area (after toolbar + padding)
  contentHeight: number;

  svgHeight: number;

  innerWidth: number;
  innerHeight: number;
  margin: ChartMargin;

  svgRef: React.RefObject<SVGSVGElement>;

  // full merged api (download + zoom/pan/reset if provided)
  actionsApi: ChartActionsApi;
};

type Props = {
  height: number;
  title?: string;
  filename?: string;

  margin?: ChartMargin;
  className?: string;

  enabled?: Partial<Record<ChartAction, boolean>>;

  actions?: Partial<ChartActionsApi>;

  children: (args: ChartContainerRenderArgs) => React.ReactNode;
};

const DEFAULT_MARGIN: ChartMargin = { top: 16, right: 16, bottom: 40, left: 56 };

const TOOLBAR_HEIGHT = 32;
const TOOLBAR_GAP = 8;
const CONTAINER_PADDING_Y = 24;

export const ChartContainer: React.FC<Props> = ({
  height,
  title,
  filename = "chart",
  margin = DEFAULT_MARGIN,
  className,
  enabled,
  actions,
  children,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  const baseActions: ChartActionsApi = useMemo(
    () => ({
      downloadPng: () => {
        if (!svgRef.current) return;
        exportSvgToPng(svgRef.current!, {
          filename: "bar-chart.png",
          scale: 2,
          background:
            defaultChartTheme.background === "transparent"
              ? "#0b1220"
              : defaultChartTheme.background,
        });
      },
    }),
    [filename],
  );

  const actionsApi: ChartActionsApi = useMemo(
    () => ({ ...baseActions, ...(actions ?? {}) }),
    [baseActions, actions],
  );

  const hasAnyEnabled = (enabled?: Partial<Record<ChartAction, boolean>>) =>
    !!enabled && Object.values(enabled).some(Boolean);

  const effectiveEnabled = hasAnyEnabled(enabled) ? enabled : undefined;
  const hasToolbar = Boolean(title) || Boolean(effectiveEnabled);

  const toolbarTotal = hasToolbar ? TOOLBAR_HEIGHT + TOOLBAR_GAP : 0;

  return (
    <div
      className={cn("relative p-3", className)}
      style={{ height, background: defaultChartTheme.background }}
    >
      {hasToolbar && (
        <div className="mb-5 flex items-center justify-between h-[32px]">
          {!!title ? <H3 className="pl-5 mb-2">{title}</H3> : <div />}

          {effectiveEnabled ? (
            <ChartActions
              api={actionsApi}
              enabled={effectiveEnabled}
              state={(actions as any)?.__state}
            />
          ) : null}
        </div>
      )}

      <ParentSize>
        {({ width }) => {
          const contentHeight = Math.max(0, height - toolbarTotal - CONTAINER_PADDING_Y);
          const innerWidth = Math.max(0, width - margin.left - margin.right);
          const innerHeight = Math.max(0, contentHeight - margin.top - margin.bottom);

          return children({
            width,
            contentHeight,
            svgHeight: contentHeight,
            innerWidth,
            innerHeight,
            margin,
            svgRef,
            actionsApi,
          });
        }}
      </ParentSize>
    </div>
  );
};
