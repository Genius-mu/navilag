"use client";

/**
 * NaviLag — Tracking HUD
 *
 * Two small surfaces shown while a route is active:
 *
 *   - A signal pill. Deliberately silent when the fix is good — a badge
 *     that says "everything is fine" is noise. It only appears when
 *     there's something worth knowing.
 *   - A drift card, when the user has left the route, offering a reroute.
 *
 * Renders nothing when tracking is off or there's nothing to report,
 * so it can sit in the map layout unconditionally.
 */

import { Satellite, SignalLow, TriangleAlert, RotateCw } from "lucide-react";
import { useRouteTracking } from "@/lib/hooks/useRouteTracking";

export default function TrackingHUD({
  enabled,
  onReroute,
  isRerouting = false,
}: {
  /** Pass `route !== null`. */
  enabled: boolean;
  /** Refetch the route from the current position. Omit to hide the button. */
  onReroute?: () => void;
  isRerouting?: boolean;
}) {
  const { signal, accuracy, distanceFromRoute, isOffRoute } = useRouteTracking({
    enabled,
  });

  if (!enabled) return null;

  const pill = signalPill(signal, accuracy);
  if (!pill && !isOffRoute) return null;

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2">
      {pill && (
        <div
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${pill.className}`}
        >
          {pill.icon}
          <span>{pill.label}</span>
        </div>
      )}

      {isOffRoute && (
        <div className="pointer-events-auto w-full max-w-sm rounded-lg border border-warning/40 bg-bg-overlay/95 p-3 shadow-lg backdrop-blur-xl">
          <div className="flex items-start gap-2.5">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-text-primary">
                You&apos;ve drifted off the route
              </div>
              <div className="mt-0.5 text-[11px] text-text-secondary tabular">
                About {formatMetres(distanceFromRoute)} from the line
              </div>
            </div>
          </div>

          {onReroute && (
            <button
              type="button"
              onClick={onReroute}
              disabled={isRerouting}
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              <RotateCw
                className={`h-3 w-3 ${isRerouting ? "animate-spin" : ""}`}
              />
              {isRerouting ? "Recalculating…" : "Route from where I am"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pill config
// ---------------------------------------------------------------------------

type Pill = {
  icon: React.ReactNode;
  label: string;
  className: string;
};

/**
 * Returns null for "good" — no badge is the right way to say the fix
 * is fine. Everything else earns a mention.
 */
function signalPill(
  signal: ReturnType<typeof useRouteTracking>["signal"],
  accuracy: number | null,
): Pill | null {
  switch (signal) {
    case "good":
    case "idle":
      return null;

    case "acquiring":
      return {
        icon: <Satellite className="h-3 w-3 animate-pulse" />,
        label: "Finding you…",
        className: "border-border-default bg-bg-overlay/90 text-text-secondary",
      };

    case "fair":
      return {
        icon: <SignalLow className="h-3 w-3" />,
        label: `Fair signal · ±${Math.round(accuracy ?? 0)}m`,
        className: "border-border-default bg-bg-overlay/90 text-text-secondary",
      };

    case "weak":
      return {
        icon: <SignalLow className="h-3 w-3" />,
        label: `Weak signal · ±${Math.round(accuracy ?? 0)}m`,
        className: "border-warning/40 bg-warning/10 text-warning",
      };

    case "stale":
      return {
        icon: <TriangleAlert className="h-3 w-3" />,
        label: "Lost signal — position may be old",
        className: "border-warning/40 bg-warning/10 text-warning",
      };

    case "denied":
      return {
        icon: <TriangleAlert className="h-3 w-3" />,
        label: "Location off",
        className: "border-border-default bg-bg-overlay/90 text-text-muted",
      };
  }
}

function formatMetres(m: number | null): string {
  if (m === null) return "—";
  if (m < 1000) return `${Math.round(m)}m`;
  return `${(m / 1000).toFixed(1)}km`;
}
