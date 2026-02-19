import React, { Fragment } from "react";
import type { ChartActionsApi, ChartAction } from "./types";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { cn } from "@/lib/utils";

type Props = {
  api: ChartActionsApi;
  enabled?: Partial<Record<ChartAction, boolean>>;
  state?: { panOn?: boolean; brushOn?: boolean };
  className?: string;
};

const DEFAULT_ENABLED: Record<ChartAction, boolean> = {
  zoom_in: true,
  zoom_out: true,
  pan: true,
  reset: true,
  download_png: true,
  brush: false,
};

export const ChartActions: React.FC<Props> = ({ api, enabled, state, className }) => {
  const initEnabled = { ...DEFAULT_ENABLED, ...(enabled ?? {}) };

  return (
    <Menubar className={cn("w-fit flex items-center gap-1", className)}>
      {/* Zoom In */}
      {initEnabled.zoom_in && (
        <button
          onClick={api.zoomIn}
          disabled={!api.zoomIn}
          className="px-3 py-1.5 text-sm rounded-md hover:bg-muted disabled:opacity-50"
        >
          Zoom +
        </button>
      )}

      {/* Zoom Out */}
      {initEnabled.zoom_out && (
        <button
          onClick={api.zoomOut}
          disabled={!api.zoomOut}
          className="px-3 py-1.5 text-sm rounded-md hover:bg-muted disabled:opacity-50"
        >
          Zoom −
        </button>
      )}

      {/* Reset */}
      {initEnabled.reset && (
        <button
          onClick={api.reset}
          disabled={!api.reset}
          className="px-3 py-1.5 text-sm rounded-md hover:bg-muted disabled:opacity-50"
        >
          Reset
        </button>
      )}

      {/* Tools */}
      {(initEnabled.pan || initEnabled.brush || initEnabled.download_png) && (
        <MenubarMenu>
          <MenubarTrigger>Tools</MenubarTrigger>
          <MenubarContent className="min-w-44">
            <MenubarGroup>
              {/* Pan */}
              {initEnabled.pan && (
                <MenubarCheckboxItem
                  checked={state?.panOn}
                  onCheckedChange={(v) => api.setPanMode?.(!!v)}
                  disabled={!api.setPanMode}
                >
                  Pan
                </MenubarCheckboxItem>
              )}

              {/* Brush */}
              {initEnabled.brush && (
                <MenubarCheckboxItem
                  checked={state?.brushOn}
                  onCheckedChange={(v) => api.setBrushMode?.(!!v)}
                  disabled={!api.setBrushMode}
                >
                  Brush / Crop
                </MenubarCheckboxItem>
              )}
            </MenubarGroup>

            {/* Export */}
            {initEnabled.download_png && (
              <Fragment>
                {initEnabled.pan || (initEnabled.brush && <MenubarSeparator />)}
                <MenubarGroup>
                  <MenubarItem onClick={api.downloadPng} disabled={!api.downloadPng}>
                    Export PNG
                  </MenubarItem>
                </MenubarGroup>
              </Fragment>
            )}
          </MenubarContent>
        </MenubarMenu>
      )}
    </Menubar>
  );
};
