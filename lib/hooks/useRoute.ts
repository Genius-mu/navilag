"use client";

/**
 * NaviLag — Route hook (walking directions)
 *
 * Accuracy matters more than anything else here, so routing runs in tiers:
 *
 *   1. FOSSGIS "routed-foot" (OSRM with the FOOT profile) — knows campus
 *      footpaths, walkways and shortcuts from OpenStreetMap.
 *   2. The OSRM demo server — NOTE it only ever serves the CAR profile,
 *      whatever the URL says. Kept as a fallback because a road route is
 *      better than nothing, but it's flagged as such in the UI.
 *   3. A straight line, clearly labelled, so the app never dead-ends.
 *
 * Walking time is computed from distance at a campus pace rather than
 * trusting the server (the car fallback would say 1 min for 900 m).
 *
 * Off campus? If you're more than ~2.5 km from UNILAG, we route from
 * the Main Gate instead of from your house — that's what freshers
 * planning their first day actually want.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useMapStore } from "@/lib/store/useMapStore";
import { CAMPUS_CENTER, getLocationById } from "@/lib/data/locations";
import { estimateWalkingSeconds, haversineDistance } from "@/lib/utils/distance";
import type { LatLng, Route, RouteStep } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RouteError = {
  code: "network" | "no-route" | "invalid" | "rate-limited";
  message: string;
};

export type UseRouteReturn = {
  route: Route | null;
  isLoading: boolean;
  error: RouteError | null;
  fetchRoute: (from: LatLng, to: LatLng, destinationId?: string) => Promise<void>;
  clearRoute: () => void;
};

// ---------------------------------------------------------------------------
// Engines
// ---------------------------------------------------------------------------

const ENGINES: Array<{ id: "foot" | "road"; base: string }> = [
  { id: "foot", base: "https://routing.openstreetmap.de/routed-foot/route/v1/foot" },
  { id: "road", base: "https://router.project-osrm.org/route/v1/foot" },
];

const OFF_CAMPUS_METRES = 2500;
const ENGINE_TIMEOUT_MS = 8000;

function buildUrl(base: string, from: LatLng, to: LatLng): string {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const params = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    steps: "true",
  });
  return `${base}/${coords}?${params.toString()}`;
}

type OsrmStep = {
  distance: number;
  duration: number;
  maneuver: { location: [number, number]; type?: string; modifier?: string };
  name?: string;
};

type OsrmResponse = {
  code: string;
  routes: Array<{
    distance: number;
    duration: number;
    geometry: { type: "LineString"; coordinates: [number, number][] };
    legs: Array<{ steps: OsrmStep[] }>;
  }>;
  message?: string;
};

// ---------------------------------------------------------------------------
// Instructions — short, human, no "onto the path" filler
// ---------------------------------------------------------------------------

function formatManeuver(step: OsrmStep, destinationName?: string): string {
  const type = step.maneuver.type ?? "continue";
  const mod = step.maneuver.modifier;
  const named = step.name && step.name.trim() ? step.name.trim() : null;
  const onto = named ? ` onto ${named}` : "";
  const dir = (m?: string) =>
    !m || m === "straight" ? "straight" : m.replace("slight ", "slightly ").replace("sharp ", "sharp ");

  switch (type) {
    case "depart":
      return named ? `Start on ${named}` : "Start walking";
    case "arrive":
      return destinationName ? `Arrive at ${destinationName}` : "You've arrived";
    case "turn":
    case "end of road":
      return mod === "uturn" ? "Turn around" : `Turn ${dir(mod)}${onto}`;
    case "fork":
      return `Keep ${mod?.includes("left") ? "left" : mod?.includes("right") ? "right" : "straight"} at the fork${onto}`;
    case "roundabout":
    case "rotary":
      return `At the roundabout, exit${onto || " ahead"}`;
    case "new name":
    case "continue":
    default:
      return mod && mod !== "straight" ? `Bear ${dir(mod)}${onto}` : `Continue straight${onto}`;
  }
}

/** Merge tiny consecutive "continue" steps — OSRM is chatty on campuses. */
function tidySteps(steps: RouteStep[]): RouteStep[] {
  const out: RouteStep[] = [];
  for (const s of steps) {
    const prev = out[out.length - 1];
    if (prev && s.instruction.startsWith("Continue") && prev.instruction.startsWith("Continue")) {
      prev.distanceMeters += s.distanceMeters;
      prev.durationSeconds += s.durationSeconds;
      continue;
    }
    if (s.distanceMeters < 8 && s.instruction.startsWith("Continue") && out.length > 0) {
      out[out.length - 1].distanceMeters += s.distanceMeters;
      continue;
    }
    out.push({ ...s });
  }
  return out;
}

async function fetchWithTimeout(url: string, signal: AbortSignal): Promise<Response> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), ENGINE_TIMEOUT_MS);
  const onAbort = () => timeout.abort();
  signal.addEventListener("abort", onAbort);
  try {
    return await fetch(url, { signal: timeout.signal });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
  }
}

async function routeWith(
  engine: (typeof ENGINES)[number],
  from: LatLng,
  to: LatLng,
  signal: AbortSignal,
  destinationName?: string,
): Promise<Route> {
  const res = await fetchWithTimeout(buildUrl(engine.base, from, to), signal);
  if (res.status === 429) throw { code: "rate-limited", message: "Too many requests — try again in a moment." };
  if (!res.ok) throw { code: "network", message: `Routing server returned ${res.status}.` };

  const data: OsrmResponse = await res.json();
  if (data.code !== "Ok" || data.routes.length === 0) {
    throw { code: "no-route", message: data.message ?? "No walking route found." };
  }

  const first = data.routes[0];
  const geometry: LatLng[] = first.geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));

  const steps = tidySteps(
    first.legs.flatMap((leg) =>
      leg.steps.map((step) => {
        const [lng, lat] = step.maneuver.location;
        return {
          instruction: formatManeuver(step, destinationName),
          distanceMeters: step.distance,
          durationSeconds: estimateWalkingSeconds(step.distance),
          coords: { lat, lng },
        };
      }),
    ),
  );

  // Include the "last metres" from where the path network ends to the door.
  const tail = haversineDistance(geometry[geometry.length - 1], to);
  const distance = first.distance + tail;

  return {
    geometry,
    distanceMeters: distance,
    durationSeconds: estimateWalkingSeconds(distance),
    steps,
    source: engine.id,
    unmappedTailMetres: Math.round(tail),
  };
}

function straightLine(from: LatLng, to: LatLng, destinationName?: string): Route {
  const d = haversineDistance(from, to);
  return {
    geometry: [from, to],
    distanceMeters: d,
    durationSeconds: estimateWalkingSeconds(d * 1.3), // paths are never straight
    steps: [
      {
        instruction: "Head toward the pin (approximate)",
        distanceMeters: d,
        durationSeconds: estimateWalkingSeconds(d),
        coords: from,
      },
      { instruction: destinationName ? `Arrive at ${destinationName}` : "Arrive", distanceMeters: 0, durationSeconds: 0, coords: to },
    ],
    source: "straight",
  };
}

// Small in-memory cache: same trip twice shouldn't hit the network.
const cache = new Map<string, Route>();
const key = (a: LatLng, b: LatLng) =>
  [a.lat, a.lng, b.lat, b.lng].map((n) => n.toFixed(5)).join(",");

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useRoute(): UseRouteReturn {
  const storeRoute = useMapStore((s) => s.route);
  const setRoute = useMapStore((s) => s.setRoute);
  const clearStoreRoute = useMapStore((s) => s.clearRoute);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<RouteError | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const fetchRoute = useCallback(
    async (rawFrom: LatLng, to: LatLng, destinationId?: string) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      // Off campus → start at the Main Gate.
      let from = rawFrom;
      let originLabel: string | null = null;
      if (haversineDistance(rawFrom, CAMPUS_CENTER) > OFF_CAMPUS_METRES) {
        const gate = getLocationById("main-gate");
        if (gate) {
          from = gate.coords;
          originLabel = "Main Gate";
        }
      }

      const destinationName = destinationId ? getLocationById(destinationId)?.name : undefined;
      const k = key(from, to);

      try {
        let route = cache.get(k) ?? null;
        let lastError: RouteError | null = null;

        for (const engine of route ? [] : ENGINES) {
          try {
            route = await routeWith(engine, from, to, controller.signal, destinationName);
            break;
          } catch (err) {
            if (controller.signal.aborted) return;
            lastError =
              typeof err === "object" && err !== null && "code" in err
                ? (err as RouteError)
                : { code: "network", message: "Couldn't reach the routing service." };
          }
        }

        if (!route) {
          // Every engine failed. If they were reachable but found nothing,
          // or we're offline, still show a direction to walk in.
          route = straightLine(from, to, destinationName);
          if (lastError?.code === "rate-limited") setError(lastError);
        }

        if (route.source !== "straight") cache.set(k, route);
        if (controller.signal.aborted) return;
        setRoute(route, destinationId ?? null, from, originLabel);
      } finally {
        if (controllerRef.current === controller) setIsLoading(false);
      }
    },
    [setRoute],
  );

  const clearRoute = useCallback(() => {
    controllerRef.current?.abort();
    clearStoreRoute();
    setError(null);
    setIsLoading(false);
  }, [clearStoreRoute]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { route: storeRoute, isLoading, error, fetchRoute, clearRoute };
}
