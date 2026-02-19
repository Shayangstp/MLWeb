import { useCallback, useMemo, useRef, useState } from "react";
import { ChartActionsApi } from "./types";

type ZoomLike = {
  transformMatrix: {
    scaleX: number;
    scaleY: number;
    translateX: number;
    translateY: number;
    skewX: number;
    skewY: number;
  };
  setTransformMatrix: (m: any) => void;
  reset: () => void;
  scale: (args: { scaleX: number; scaleY: number }) => void;
  handleWheel: (e: any) => void;
};

type ClampArgs = {
  xMax: number;
  yMax: number;
};

type OverlayArgs<TTooltip> = {
  // current zoom instance
  zoom: ZoomLike;
  // margins from ChartContainer
  margin: { top: number; left: number };
  // plot sizes (innerWidth/innerHeight)
  xMax: number;
  yMax: number;

  getTooltipData?: (args: {
    px: number; // plot-local x in SVG space (0..xMax)
    py: number; // plot-local y in SVG space (0..yMax)
    zoom: ZoomLike;
  }) => TTooltip | null;

  // show/hide tooltip
  showTooltip?: (args: { tooltipData: TTooltip; tooltipLeft: number; tooltipTop: number }) => void;
  hideTooltip?: () => void;
};

function clampTranslate(
  scaleX: number,
  scaleY: number,
  tx: number,
  ty: number,
  xMax: number,
  yMax: number,
) {
  const minX = Math.min(0, xMax - xMax * scaleX);
  const maxX = 0;

  const minY = Math.min(0, yMax - yMax * scaleY);
  const maxY = 0;

  return {
    tx: Math.max(minX, Math.min(maxX, tx)),
    ty: Math.max(minY, Math.min(maxY, ty)),
  };
}

export function useChartController() {
  // modes
  const [panOn, setPanOn] = useState(false);
  const [brushOn, setBrushOn] = useState(false);

  // refs
  const zoomRef = useRef<ZoomLike | null>(null);
  const clampRef = useRef<(() => void) | null>(null);

  const panRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTX: number;
    startTY: number;
    raf: number | null;
    nextTX: number;
    nextTY: number;
  } | null>(null);

  // attach zoom instance each render
  const attachZoom = useCallback((zoom: ZoomLike, { xMax, yMax }: ClampArgs) => {
    zoomRef.current = zoom;

    // keep a stable clamp closure for toolbar buttons
    const doClamp = () => {
      const { scaleX, scaleY, translateX, translateY, skewX, skewY } = zoom.transformMatrix;

      const minX = Math.min(0, xMax - xMax * scaleX);
      const maxX = 0;

      const minY = Math.min(0, yMax - yMax * scaleY);
      const maxY = 0;

      const nextX = Math.max(minX, Math.min(maxX, translateX));
      const nextY = Math.max(minY, Math.min(maxY, translateY));

      if (nextX !== translateX || nextY !== translateY) {
        zoom.setTransformMatrix({
          scaleX,
          scaleY,
          translateX: nextX,
          translateY: nextY,
          skewX,
          skewY,
        });
      }
    };

    clampRef.current = doClamp;
  }, []);

  const clampTransform = useCallback((zoom?: ZoomLike) => {
    // if called from brush end with a local zoom
    if (zoom) {
      clampRef.current?.();
      return;
    }
    clampRef.current?.();
  }, []);

  // actions for ChartContainer toolbar
  const actions = useMemo<ChartActionsApi>(() => {
    return {
      zoomIn: () => {
        zoomRef.current?.scale({ scaleX: 1.2, scaleY: 1.2 });
        clampRef.current?.();
      },
      zoomOut: () => {
        zoomRef.current?.scale({ scaleX: 0.8, scaleY: 0.8 });
        clampRef.current?.();
      },
      reset: () => {
        zoomRef.current?.reset();
        clampRef.current?.();
        setPanOn(false);
        setBrushOn(false);
      },
      setPanMode: (on: boolean) => {
        setPanOn(on);
        if (on) setBrushOn(false);
      },
      setBrushMode: (on: boolean) => {
        setBrushOn(on);
        if (on) setPanOn(false);
      },

      // keep your current ChartContainer pattern working:
      __state: { panOn, brushOn } as any,
    } as any;
  }, [panOn, brushOn]);

  const onNativeWheel = useCallback(
    (e: WheelEvent) => {
      const shouldCapture = panOn || brushOn;

      if (!shouldCapture) return;

      e.preventDefault();
      e.stopPropagation();

      // use the latest zoom instance you stored
      zoomRef.current?.handleWheel(e as any);
      clampRef.current?.();
    },
    [panOn, brushOn],
  );

  // overlay event handlers (shared)
  const getOverlayHandlers = useCallback(
    <TTooltip>(cfg: OverlayArgs<TTooltip>) => {
      const { zoom, margin, xMax, yMax, getTooltipData, showTooltip, hideTooltip } = cfg;

      return {
        onWheel: (e: any) => {
          if (!panOn) return;

          e.stopPropagation();
          e.preventDefault();

          zoom.handleWheel(e);
          clampRef.current?.();
        },

        onPointerDown: (e: any) => {
          if (!panOn || brushOn) return;

          e.preventDefault();
          e.currentTarget?.setPointerCapture?.(e.pointerId);

          const t = zoom.transformMatrix;

          panRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            startTX: t.translateX,
            startTY: t.translateY,
            raf: null,
            nextTX: t.translateX,
            nextTY: t.translateY,
          };
        },

        onPointerMove: (e: any) => {
          // tooltip
          if (!brushOn && getTooltipData && showTooltip && hideTooltip) {
            const svg = e.currentTarget?.ownerSVGElement as SVGSVGElement | null;
            if (!svg) {
              hideTooltip();
            } else {
              // localPoint-like without importing anything use SVG point
              const pt = svg.createSVGPoint();
              pt.x = e.clientX;
              pt.y = e.clientY;
              const p = pt.matrixTransform(svg.getScreenCTM()?.inverse());
              if (!p) {
                hideTooltip();
              } else {
                const px = p.x - margin.left;
                const py = p.y - margin.top;

                if (px < 0 || px > xMax || py < 0 || py > yMax) {
                  hideTooltip();
                } else {
                  const td = getTooltipData({ px, py, zoom });
                  if (!td) hideTooltip();
                  else {
                    showTooltip({
                      tooltipData: td,
                      tooltipLeft: p.x + 12,
                      tooltipTop: p.y + 12,
                    });
                  }
                }
              }
            }
          }

          // pan
          const st = panRef.current;
          if (!st?.active || !panOn || brushOn) return;

          e.preventDefault();

          const t = zoom.transformMatrix;

          const dx = e.clientX - st.startX;
          const dy = e.clientY - st.startY;

          let tx = st.startTX + dx;
          let ty = st.startTY + dy;

          const clamped = clampTranslate(t.scaleX, t.scaleY, tx, ty, xMax, yMax);
          st.nextTX = clamped.tx;
          st.nextTY = clamped.ty;

          if (st.raf == null) {
            st.raf = requestAnimationFrame(() => {
              const s2 = panRef.current;
              if (!s2) return;

              zoom.setTransformMatrix({
                ...zoom.transformMatrix,
                translateX: s2.nextTX,
                translateY: s2.nextTY,
              });

              s2.raf = null;
            });
          }
        },

        onPointerUp: (e: any) => {
          const st = panRef.current;
          if (!st) return;

          e.currentTarget?.releasePointerCapture?.(e.pointerId);
          if (st.raf != null) cancelAnimationFrame(st.raf);

          panRef.current = null;
        },

        onPointerLeave: (e: any) => {
          const st = panRef.current;
          if (st?.raf != null) cancelAnimationFrame(st.raf);
          panRef.current = null;

          e.currentTarget?.releasePointerCapture?.(e.pointerId);
          hideTooltip?.();
        },
      };
    },
    [panOn, brushOn],
  );

  return {
    panOn,
    brushOn,
    setPanOn,
    setBrushOn,

    zoomRef,
    attachZoom,
    clampTransform,

    onNativeWheel,
    actions,
    getOverlayHandlers,
  };
}
