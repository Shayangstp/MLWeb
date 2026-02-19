export type ChartAction = "zoom_in" | "zoom_out" | "pan" | "brush" | "reset" | "download_png";

export type ChartMargin = { top: number; right: number; bottom: number; left: number };

export type ChartTheme = {
  background?: string;
  grid?: string;
  axis?: string;
  label?: string;
  tooltipBg?: string;
  tooltipText?: string;
  LegendLabel?: string;
};

export type ChartTooltip<T> = {
  tooltipData?: T;
  tooltipLeft?: number;
  tooltipTop?: number;
  showTooltip: (args: { tooltipData?: T; tooltipLeft?: number; tooltipTop?: number }) => void;
  hideTooltip: () => void;
};

export type ChartActionsApi = {
  zoomIn?: () => void;
  zoomOut?: () => void;
  reset?: () => void;
  downloadPng?: () => void;

  setPanMode?: (on: boolean) => void;
  setBrushMode?: (on: boolean) => void;
};
