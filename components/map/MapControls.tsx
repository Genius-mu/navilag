"use client";

/**
 * NaviLag — Map controls (3D map)
 *
 * Floating stack on the right edge:
 *   zoom · 2D/3D · compass · basemap · locate · recenter · follow
 *
 * Stateless about the camera — CampusMap passes pitch/bearing in and
 * imperative actions down.
 */

import { useEffect, useState } from "react";
import {
  Plus,
  Minus,
  Locate,
  LocateFixed,
  Crosshair,
  Loader2,
  Layers,
  Navigation2,
  HelpCircle,
} from "lucide-react";
import { useExplorerStore } from "@/lib/store/useExplorerStore";

import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { useMapStore } from "@/lib/store/useMapStore";
import type { LatLng } from "@/lib/data/types";
import type { BasemapId } from "@/lib/map/layers";

type Actions = {
  zoomIn: () => void;
  zoomOut: () => void;
  toggle3D: () => void;
  resetNorth: () => void;
  recenter: () => void;
  flyTo: (p: LatLng) => void;
  startFollow: () => void;
  stopFollow: () => void;
};

export default function MapControls({
  pitch,
  bearing,
  basemap,
  following,
  canFollow,
  onBasemap,
  actions,
}: {
  pitch: number;
  bearing: number;
  basemap: BasemapId;
  following: boolean;
  canFollow: boolean;
  onBasemap: (b: BasemapId) => void;
  actions: Actions;
}) {
  const userPosition = useMapStore((s) => s.userPosition);
  const geo = useGeolocation();
  const [pendingLocate, setPendingLocate] = useState(false);
  const openTour = useExplorerStore((s) => s.openWalkthrough);

  const is3D = pitch > 10;
  const rotated = Math.abs(bearing) > 1;

  const handleLocate = () => {
    if (userPosition) return actions.flyTo(userPosition);
    setPendingLocate(true);
    geo.request();
  };

  useEffect(() => {
    if (pendingLocate && geo.position) {
      actions.flyTo(geo.position);
      setPendingLocate(false);
    }
  }, [pendingLocate, geo.position, actions]);

  useEffect(() => {
    if (geo.error || geo.permission === "denied") setPendingLocate(false);
  }, [geo.error, geo.permission]);

  return (
    <div className="pointer-events-none absolute right-3 top-1/2 z-[25] -translate-y-1/2 md:right-5">
      <div className="pointer-events-auto flex flex-col gap-2">
        <Group className="navilag-zoom-group">
          <Btn onClick={actions.zoomIn} label="Zoom in">
            <Plus className="h-4 w-4" />
          </Btn>
          <Divider />
          <Btn onClick={actions.zoomOut} label="Zoom out">
            <Minus className="h-4 w-4" />
          </Btn>
        </Group>

        <Group>
          <Btn onClick={actions.toggle3D} label={is3D ? "Flatten to 2D" : "Tilt to 3D"} active={is3D}>
            <span className="font-display text-[11px] font-bold tracking-tight">
              {is3D ? "3D" : "2D"}
            </span>
          </Btn>
          <Divider />
          <Btn onClick={actions.resetNorth} label="Point north" active={rotated}>
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 transition-transform duration-150"
              style={{ transform: `rotate(${-bearing}deg)` }}
              aria-hidden
            >
              <path d="M12 3 L15.5 12 H8.5 Z" fill="#f87171" />
              <path d="M12 21 L8.5 12 H15.5 Z" fill="currentColor" opacity="0.55" />
            </svg>
          </Btn>
          <Divider />
          <Btn
            onClick={() => onBasemap(basemap === "dark" ? "satellite" : "dark")}
            label={basemap === "dark" ? "Satellite view" : "Map view"}
            active={basemap === "satellite"}
          >
            <Layers className="h-4 w-4" />
          </Btn>
        </Group>

        <Group>
          <Btn
            onClick={handleLocate}
            label={userPosition ? "Go to my location" : "Find me"}
            active={!!userPosition}
            disabled={geo.permission === "unsupported"}
          >
            {geo.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
            ) : userPosition ? (
              <LocateFixed className="h-4 w-4" />
            ) : (
              <Locate className="h-4 w-4" />
            )}
          </Btn>
          <Divider />
          <Btn onClick={actions.recenter} label="Whole campus">
            <Crosshair className="h-4 w-4" />
          </Btn>
          <Divider />
          <Btn onClick={openTour} label="How it works">
            <HelpCircle className="h-4 w-4" />
          </Btn>
        </Group>

        {canFollow && (
          <button
            type="button"
            onClick={following ? actions.stopFollow : actions.startFollow}
            aria-label={following ? "Stop following" : "Start walking mode"}
            title={following ? "Stop following" : "Walking mode"}
            className={`grid h-12 w-12 place-items-center self-center rounded-full shadow-lg transition-all ${
              following
                ? "bg-accent text-accent-fg ring-4 ring-accent/30"
                : "border border-accent/50 bg-bg-overlay/95 text-accent backdrop-blur-md hover:bg-bg-hover"
            }`}
          >
            <Navigation2 className={`h-5 w-5 ${following ? "fill-current" : ""}`} />
          </button>
        )}

        {geo.error && (
          <div className="max-w-[170px] rounded-md border border-danger/40 bg-bg-overlay/95 px-2.5 py-1.5 text-[10px] leading-snug text-danger shadow-md backdrop-blur-md">
            {geo.error.message}
          </div>
        )}
      </div>
    </div>
  );
}

function Group({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-border-default bg-bg-overlay/90 shadow-lg backdrop-blur-md ${className}`}>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-border-subtle" />;
}

function Btn({
  onClick,
  label,
  children,
  active = false,
  disabled = false,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`grid h-10 w-10 place-items-center transition-colors hover:bg-bg-hover disabled:cursor-not-allowed disabled:text-text-disabled ${
        active ? "text-accent" : "text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}
