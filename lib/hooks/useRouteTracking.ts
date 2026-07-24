"use client";

/**
 * NaviLag — Route tracking
 *
 * Turns on continuous positioning while a route is active and reports
 * two things the old one-shot flow couldn't:
 *
 *   1. Signal quality — how much to trust the current fix, including
 *      whether we've stopped receiving fixes at all.
 *   2. Drift — whether the user has left the route they're following.
 *
 * Two deliberate choices in the drift logic:
 *
 *   - The threshold is the LARGER of a fixed distance and the current
 *     accuracy radius. Being 60 m from the route means nothing when the
 *     fix is ±100 m, and shouting "you're lost" at someone standing in
 *     the right place is worse than staying quiet.
 *
 *   - Drift must persist for several seconds before it counts. A single
 *     bad fix shouldn't trigger anything; GPS in built-up areas jumps.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useMapStore } from "@/lib/store/useMapStore";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { distanceToPolyline } from "@/lib/utils/routeGeometry";

/** Baseline distance from the route before we consider it drift. */
const DRIFT_THRESHOLD_M = 50;
/** Drift must hold this long before we surface it. */
const DRIFT_SUSTAIN_MS = 8_000;
/** No fix for this long means the signal has gone. */
const STALE_FIX_MS = 30_000;
/** Accuracy bands, in metres. */
const ACCURACY_GOOD_M = 20;
const ACCURACY_FAIR_M = 50;
/** How often we re-evaluate time-based state. */
const TICK_MS = 3_000;

export type SignalQuality =
  | "idle" // not tracking
  | "acquiring" // watching, no usable fix yet
  | "good"
  | "fair"
  | "weak"
  | "stale" // had a fix, stopped getting them
  | "denied"; // permission refused

export type UseRouteTrackingReturn = {
  signal: SignalQuality;
  /** Accuracy radius of the latest fix, in metres. */
  accuracy: number | null;
  /** Distance from the active route, in metres. Null when unknown. */
  distanceFromRoute: number | null;
  /** True once drift has been sustained past the threshold. */
  isOffRoute: boolean;
  /** Age of the most recent fix in ms, or null if there's never been one. */
  fixAgeMs: number | null;
};

export function useRouteTracking({
  enabled,
}: {
  /** Usually `route !== null` — tracking is pointless without one. */
  enabled: boolean;
}): UseRouteTrackingReturn {
  const route = useMapStore((s) => s.route);

  // maximumAge 0 because a cached fix is worthless while walking.
  const { position, accuracy, error, request, stop } = useGeolocation({
    watch: true,
    highAccuracy: true,
    maximumAge: 0,
    timeout: 20_000,
  });

  const [lastFixAt, setLastFixAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [isOffRoute, setIsOffRoute] = useState(false);
  const driftStartedAtRef = useRef<number | null>(null);

  // ---- Start / stop the watcher -----------------------------------
  useEffect(() => {
    if (!enabled) {
      stop();
      setLastFixAt(null);
      setIsOffRoute(false);
      driftStartedAtRef.current = null;
      return;
    }
    request();
    return () => stop();
  }, [enabled, request, stop]);

  // ---- Stamp every incoming fix -----------------------------------
  // handleSuccess builds a fresh object per fix, so this fires even
  // when the coordinates are unchanged.
  useEffect(() => {
    if (position) setLastFixAt(Date.now());
  }, [position]);

  // ---- Tick, so staleness and drift-duration stay honest ----------
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, [enabled]);

  // ---- Distance from the route ------------------------------------
  const distanceFromRoute = useMemo(() => {
    if (!enabled || !position || !route) return null;
    return distanceToPolyline(position, route.geometry);
  }, [enabled, position, route]);

  // ---- Sustained drift --------------------------------------------
  useEffect(() => {
    if (!enabled || distanceFromRoute === null) {
      driftStartedAtRef.current = null;
      setIsOffRoute(false);
      return;
    }

    // Don't claim drift smaller than our own uncertainty
    const threshold = Math.max(DRIFT_THRESHOLD_M, accuracy ?? 0);

    if (distanceFromRoute > threshold) {
      if (driftStartedAtRef.current === null) {
        driftStartedAtRef.current = Date.now();
      }
      if (Date.now() - driftStartedAtRef.current >= DRIFT_SUSTAIN_MS) {
        setIsOffRoute(true);
      }
    } else {
      driftStartedAtRef.current = null;
      setIsOffRoute(false);
    }
    // `now` is a dep so the sustain check re-runs on tick, not only
    // when a new fix arrives.
  }, [enabled, distanceFromRoute, accuracy, now]);

  // ---- Signal quality ---------------------------------------------
  const fixAgeMs = lastFixAt === null ? null : now - lastFixAt;

  const signal = useMemo<SignalQuality>(() => {
    if (!enabled) return "idle";
    if (error?.code === "denied") return "denied";
    if (lastFixAt === null) return "acquiring";
    if (fixAgeMs !== null && fixAgeMs > STALE_FIX_MS) return "stale";
    if (accuracy === null) return "acquiring";
    if (accuracy <= ACCURACY_GOOD_M) return "good";
    if (accuracy <= ACCURACY_FAIR_M) return "fair";
    return "weak";
  }, [enabled, error, lastFixAt, fixAgeMs, accuracy]);

  return { signal, accuracy, distanceFromRoute, isOffRoute, fixAgeMs };
}
