import React from "react";
import { cn } from "@/lib/utils";
import { ChartTheme } from "./types";
import { defaultChartTheme } from "./theme";
import { P } from "../typography";

export type LegendItem = {
  id: string;
  label: string;
  color: string;
};

type Props = {
  items: LegendItem[];
  theme?: ChartTheme;
  className?: string;
};

const Legend: React.FC<Props> = ({ items, theme, className }) => {
  const initTheme = { ...defaultChartTheme, ...theme };

  if (!items?.length) return null;

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {items.map((it) => (
        <div key={it.id} className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded-sm" style={{ background: it.color }} />
          <P className="text-xs" style={{ color: initTheme.LegendLabel }}>
            {it.label}
          </P>
        </div>
      ))}
    </div>
  );
};

export default Legend;
