"use client";

/**
 * NaviLag — CampusMap (3D, MapLibre GL)
 *
 * A WebGL vector map you can tilt and rotate:
 *   - Two fingers up/down (mobile) or right-drag (desktop) to tilt
 *   - Two-finger twist or Ctrl+drag to rotate
 *   - 2D/3D toggle and compass in the control stack
 *
 * What lives here:
 *   - Map lifecycle (load engine → create map → intro camera move)
 *   - Place markers (DOM), user dot with heading, focus ring
 *   - Route drawing + camera framing + "follow me" navigation mode
 *
 * Client-only: the map page imports this with next/dynamic, ssr:false.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { LOCATIONS, CAMPUS_CENTER, getLocationById } from "@/lib/data/locations";
import { getCategoryColorRaw } from "@/lib/data/categories";
import { useMapStore, useFavoritesStore } from "@/lib/store/useMapStore";
import { useExplorerStore } from "@/lib/store/useExplorerStore";
import type { LatLng } from "@/lib/data/types";
import { haversineMetres } from "@/lib/utils/routeGeometry";

import { loadMaplibre, hasWebGL, type MLMap, type MLMarker } from "@/lib/map/maplibre";
import {
  getStyle,
  installCampusLayers,
  setRouteData,
  setFocusData,
  startRouteFlow,
  bearingBetween,
  type BasemapId,
} from "@/lib/map/layers";

import { findOsmMatches, type SnapMatch } from "@/lib/map/osmSnap";
import { createPinElement, setPinState, createUserElement } from "./LocationMarker";
import MapControls from "./MapControls";

// ---------------------------------------------------------------------------
// Camera constants
// ---------------------------------------------------------------------------

const BOUNDS: [[number, number], [number, number]] = [
  [3.372, 6.493],
  [3.422, 6.542],
];
const HOME = {
  center: [CAMPUS_CENTER.lng, CAMPUS_CENTER.lat] as [number, number],
  zoom: 16.3,
  pitch: 55,
  bearing: -18,
};
const TILT_3D = 58;
const LABEL_ZOOM = 16.9;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CampusMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markersRef = useRef<Map<string, { marker: MLMarker; el: HTMLElement }>>(new Map());
  const userMarkerRef = useRef<MLMarker | null>(null);
  const lastPosRef = useRef<LatLng | null>(null);
  const headingRef = useRef<number | null>(null);

  const [map, setMap] = useState<MLMap | null>(null);
  const [styleTick, setStyleTick] = useState(0); // bumps on every style.load
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [basemap, setBasemap] = useState<BasemapId>("dark");
  const [pitch, setPitch] = useState(0);
  const [bearing, setBearing] = useState(0);
  const [following, setFollowing] = useState(false);
  // Calibration mode (/map?calibrate=1): drag pins, copy corrected coords.
  const [calibrating] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("calibrate"),
  );
  const [fixes, setFixes] = useState<Record<string, LatLng>>({});

  const selectedLocationId = useMapStore((s) => s.selectedLocationId);
  const selectLocation = useMapStore((s) => s.selectLocation);
  const activeCategory = useMapStore((s) => s.activeCategory);
  const route = useMapStore((s) => s.route);
  const routeDestinationId = useMapStore((s) => s.routeDestinationId);
  const routeOrigin = useMapStore((s) => s.routeOrigin);
  const compareLocationId = useMapStore((s) => s.compareLocationId);
  const userPosition = useMapStore((s) => s.userPosition);
  const visited = useExplorerStore((s) => s.visited);
  const favoritesOnly = useMapStore((s) => s.favoritesOnly);
  const favorites = useFavoritesStore((s) => s.favorites);

  const basemapRef = useRef(basemap);
  basemapRef.current = basemap;

  // ---- Create the map ------------------------------------------------
  useEffect(() => {
    if (!containerRef.current) return;
    if (!hasWebGL()) {
      setFailure("Your browser can't draw the 3D map (WebGL is off).");
      return;
    }

    let cancelled = false;
    let instance: MLMap | null = null;

    loadMaplibre()
      .then((ml) => {
        if (cancelled || !containerRef.current) return;
        const reduced = prefersReducedMotion();

        instance = new ml.Map({
          container: containerRef.current,
          style: getStyle(basemapRef.current),
          center: HOME.center,
          zoom: reduced ? HOME.zoom : 14.8,
          pitch: reduced ? HOME.pitch : 0,
          bearing: reduced ? HOME.bearing : 0,
          minZoom: 14,
          maxZoom: 20,
          maxPitch: 75,
          maxBounds: BOUNDS,
          attributionControl: false,
          dragRotate: true,
          pitchWithRotate: true,
          touchPitch: true,
          cooperativeGestures: false,
        });
        instance.addControl(new ml.AttributionControl({ compact: true }), "bottom-left");

        // The basemap style references a few decorative patterns (e.g.
        // "wood-pattern") its sprite doesn't ship. Give MapLibre a
        // transparent 1×1 stand-in so it stops warning in the console.
        instance.on("styleimagemissing", (e) => {
          const id = (e as { id?: string } | undefined)?.id;
          if (!id || !instance || instance.hasImage(id)) return;
          instance.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) });
        });

        instance.on("style.load", () => {
          if (!instance) return;
          installCampusLayers(instance, basemapRef.current);
          setStyleTick((t) => t + 1);
        });

        instance.once("load", () => {
          if (!instance || cancelled) return;
          setMap(instance);
          // The signature move: glide from flat overview into 3D.
          if (!reduced && !useMapStore.getState().selectedLocationId) {
            instance.flyTo({ ...HOME, duration: 2600, essential: true, curve: 1.2 });
          }
        });

        const syncCamera = () => {
          if (!instance) return;
          // Rounded so React bails out of most per-frame updates.
          setPitch(Math.round(instance.getPitch()));
          setBearing(Math.round(instance.getBearing()));
          instance
            .getContainer()
            .classList.toggle("show-labels", instance.getZoom() >= LABEL_ZOOM);
        };
        instance.on("move", syncCamera);

        // A manual drag ends follow mode — the user wants to look around.
        instance.on("dragstart", () => setFollowing(false));

        instance.on("error", (e) => {
          // Tile hiccups are noisy and harmless; only surface hard failures.
          const err = (e as { error?: { status?: number } } | undefined)?.error;
          if (err && err.status === undefined && !instance?.isStyleLoaded()) {
            console.warn("[NaviLag] map error", e);
          }
        });

        mapRef.current = instance;
      })
      .catch((err: Error) => !cancelled && setFailure(err.message));

    return () => {
      cancelled = true;
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current.clear();
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      instance?.remove();
      mapRef.current = null;
      setMap(null);
    };
  }, [attempt]);

  // ---- Basemap switching ---------------------------------------------
  const switchBasemap = useCallback((next: BasemapId) => {
    setBasemap(next);
    mapRef.current?.setStyle(getStyle(next), { diff: false });
  }, []);

  // ---- Place markers (created once per map) ---------------------------
  useEffect(() => {
    if (!map || !window.maplibregl) return;
    const ml = window.maplibregl;

    for (const loc of LOCATIONS) {
      const el = createPinElement({
        color: getCategoryColorRaw(loc.category),
        label: loc.name,
        onClick: () => {
          const s = useMapStore.getState();
          if (s.compareMode === "picking" && loc.id !== s.selectedLocationId) {
            s.setCompareLocation(loc.id);
            return;
          }
          s.selectLocation(loc.id);
        },
      });
      const marker = new ml.Marker({ element: el, anchor: "bottom", draggable: calibrating })
        .setLngLat([loc.coords.lng, loc.coords.lat])
        .addTo(map);
      if (calibrating) {
        marker.on("dragend", () => {
          const { lng, lat } = marker.getLngLat();
          setFixes((f) => ({ ...f, [loc.id]: { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } }));
        });
      }
      markersRef.current.set(loc.id, { marker, el });
    }

    const markers = markersRef.current;
    return () => {
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
    };
  }, [map, calibrating]);

  // ---- Marker state: filter, active, visited --------------------------
  useEffect(() => {
    markersRef.current.forEach(({ el }, id) => {
      const loc = getLocationById(id);
      const active =
        id === selectedLocationId || id === routeDestinationId || id === compareLocationId;
      const hidden =
        !active &&
        ((!!activeCategory && loc?.category !== activeCategory) ||
          (favoritesOnly && !favorites.some((f) => f.locationId === id)));
      el.style.display = hidden ? "none" : "";
      setPinState(el, { active, visited: !!visited[id] });
    });
  }, [map, selectedLocationId, routeDestinationId, compareLocationId, activeCategory, visited, favoritesOnly, favorites]);

  // ---- Focus ring (re-applied after basemap switches) -----------------
  useEffect(() => {
    if (!map) return;
    const loc = selectedLocationId ? getLocationById(selectedLocationId) : null;
    setFocusData(map, loc?.coords ?? null, loc ? getCategoryColorRaw(loc.category) : undefined);
  }, [map, selectedLocationId, styleTick]);

  // ---- Fly to selection -----------------------------------------------
  useEffect(() => {
    if (!map) return;
    const loc = selectedLocationId ? getLocationById(selectedLocationId) : null;
    if (!loc || useMapStore.getState().route) return;

    map.flyTo({
      center: [loc.coords.lng, loc.coords.lat],
      zoom: Math.max(map.getZoom(), 17.6),
      pitch: Math.max(map.getPitch(), 50),
      duration: prefersReducedMotion() ? 0 : 1200,
      essential: true,
      // Keep the pin above the bottom sheet on phones.
      padding: { top: 80, bottom: window.innerWidth < 768 ? 260 : 40, left: 0, right: 0 },
    });
  }, [map, selectedLocationId]);

  // ---- Route drawing (re-applied after basemap switches) --------------
  useEffect(() => {
    if (!map) return;
    if (!route || route.geometry.length < 2) {
      setRouteData(map, null);
      return;
    }
    const dest = routeDestinationId ? getLocationById(routeDestinationId) : null;
    setRouteData(map, route.geometry, { from: routeOrigin, to: dest?.coords ?? null });
    return startRouteFlow(map);
  }, [map, route, routeDestinationId, routeOrigin, styleTick]);

  // ---- Route framing: whole walk, rotated so you walk "up" the screen --
  useEffect(() => {
    if (!map) return;
    if (!route || route.geometry.length < 2) {
      setFollowing(false);
      return;
    }
    const pts = route.geometry;
    const lngs = pts.map((p) => p.lng);
    const lats = pts.map((p) => p.lat);
    const bounds: [[number, number], [number, number]] = [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
    const walkBearing = bearingBetween(pts[0], pts[pts.length - 1]);
    const isPhone = window.innerWidth < 768;
    const cam = map.cameraForBounds(bounds, {
      padding: { top: isPhone ? 170 : 140, bottom: isPhone ? 140 : 80, left: 50, right: 70 },
      bearing: walkBearing,
      maxZoom: 18.5,
    });
    if (!cam) return;
    map.easeTo({
      center: [cam.center.lng, cam.center.lat],
      zoom: cam.zoom - 0.35, // tilt eats some of the frame
      bearing: walkBearing,
      pitch: 52,
      duration: prefersReducedMotion() ? 0 : 1400,
      essential: true,
    });
  }, [map, route]);

  // ---- User dot + heading + follow camera ------------------------------
  useEffect(() => {
    if (!map || !window.maplibregl) return;

    if (!userPosition) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      return;
    }

    // Derive heading from movement (more reliable than device compass).
    const prev = lastPosRef.current;
    if (prev && haversineMetres(prev, userPosition) > 4) {
      headingRef.current = bearingBetween(prev, userPosition);
    }
    if (!prev || haversineMetres(prev, userPosition) > 4) lastPosRef.current = userPosition;

    if (!userMarkerRef.current) {
      userMarkerRef.current = new window.maplibregl.Marker({
        element: createUserElement(),
        rotationAlignment: "map",
        pitchAlignment: "map",
      })
        .setLngLat([userPosition.lng, userPosition.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userPosition.lng, userPosition.lat]);
    }
    const el = userMarkerRef.current.getElement();
    el.classList.toggle("has-heading", headingRef.current !== null);
    if (headingRef.current !== null) userMarkerRef.current.setRotation(headingRef.current);

    if (following) {
      map.easeTo({
        center: [userPosition.lng, userPosition.lat],
        zoom: 18.4,
        pitch: 64,
        bearing: nextBearing(userPosition, route?.geometry) ?? headingRef.current ?? map.getBearing(),
        duration: 900,
        essential: true,
      });
    }
  }, [map, userPosition, following, route]);

  // ---- Calibration: snap pins to OSM labels -----------------------------
  const autoSnap = useCallback((): SnapMatch[] => {
    const m = mapRef.current;
    if (!m) return [];
    const matches = findOsmMatches(m, LOCATIONS);
    for (const match of matches) {
      markersRef.current.get(match.id)?.marker.setLngLat([match.to.lng, match.to.lat]);
    }
    if (matches.length) {
      setFixes((f) => ({ ...f, ...Object.fromEntries(matches.map((x) => [x.id, x.to])) }));
    }
    return matches;
  }, []);

  // ---- Control actions -------------------------------------------------
  const actions = useMemo(
    () => ({
      zoomIn: () => mapRef.current?.zoomIn({ duration: 300 }),
      zoomOut: () => mapRef.current?.zoomOut({ duration: 300 }),
      toggle3D: () => {
        const m = mapRef.current;
        if (!m) return;
        const flat = m.getPitch() < 10;
        m.easeTo({ pitch: flat ? TILT_3D : 0, bearing: flat ? m.getBearing() || -18 : 0, duration: 700 });
      },
      resetNorth: () => mapRef.current?.easeTo({ bearing: 0, duration: 500 }),
      recenter: () => {
        setFollowing(false);
        mapRef.current?.flyTo({ ...HOME, duration: 1200, essential: true });
      },
      flyTo: (p: LatLng) =>
        mapRef.current?.flyTo({
          center: [p.lng, p.lat],
          zoom: 18,
          pitch: Math.max(mapRef.current.getPitch(), 45),
          duration: 900,
          essential: true,
        }),
      startFollow: () => setFollowing(true),
      stopFollow: () => setFollowing(false),
    }),
    [],
  );

  // ---- Render ------------------------------------------------------------
  if (failure) {
    return (
      <div className="grid h-full w-full place-items-center bg-bg-base px-6">
        <div className="flex max-w-xs flex-col items-center gap-3 text-center">
          <AlertTriangle className="h-6 w-6 text-warning" />
          <p className="text-sm text-text-secondary">{failure}</p>
          <button
            type="button"
            onClick={() => {
              setFailure(null);
              setAttempt((a) => a + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-xs font-medium text-text-primary hover:bg-bg-hover"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="navilag-map h-full w-full" />
      {!map && <MapBootOverlay />}
      {map && (
        <MapControls
          pitch={pitch}
          bearing={bearing}
          basemap={basemap}
          following={following}
          canFollow={!!route && !!userPosition}
          onBasemap={switchBasemap}
          actions={actions}
        />
      )}
      {map && !calibrating && <TiltHint />}
      {map && calibrating && <CalibrationPanel fixes={fixes} onAutoSnap={autoSnap} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers & small pieces
// ---------------------------------------------------------------------------

/** Bearing from the user toward the route point ~25 m ahead. */
function nextBearing(user: LatLng, line?: LatLng[]): number | null {
  if (!line || line.length < 2) return null;
  let nearest = 0;
  let best = Infinity;
  line.forEach((p, i) => {
    const d = haversineMetres(user, p);
    if (d < best) {
      best = d;
      nearest = i;
    }
  });
  for (let i = nearest + 1; i < line.length; i++) {
    if (haversineMetres(user, line[i]) > 25) return bearingBetween(user, line[i]);
  }
  return bearingBetween(user, line[line.length - 1]);
}

/**
 * Pins flagged on 3 Dec 2026 by checking every pin against the OSM
 * walking network (distance to nearest path) and nearby path names.
 */
const CHECK_FIRST: { id: string; why: string }[] = [
  { id: "senate-building", why: "address is Otunba Payne St; pin is ~250 m south of it" },
  { id: "main-auditorium", why: "opposite Senate car park; 63 m from any path" },
  { id: "second-gate", why: "332 m from any path" },
  { id: "amina-hall", why: "181 m from any path" },
  { id: "new-hall", why: "100 m from any path" },
  { id: "new-hall-buttery", why: "103 m from any path" },
  { id: "new-hall-print-hub", why: "117 m from any path" },
  { id: "moremi-hall", why: "84 m from any path" },
  { id: "kofo-ademola-hall", why: "sits on a path named “Zoology” (Science)" },
  { id: "faculty-of-management-sciences", why: "“FBA Walkway” is ~300 m NW of the pin" },
  { id: "faculty-of-environmental-sciences", why: "pin is on the FBA Walkway" },
  { id: "jaja-hall", why: "71 m from any path" },
];

function CalibrationPanel({
  fixes,
  onAutoSnap,
}: {
  fixes: Record<string, LatLng>;
  onAutoSnap: () => SnapMatch[];
}) {
  const [copied, setCopied] = useState(false);
  const [snapped, setSnapped] = useState<SnapMatch[] | null>(null);
  const count = Object.keys(fixes).length;
  const json = JSON.stringify(fixes, null, 2);

  return (
    <div className="absolute bottom-24 left-3 z-30 flex max-h-[60vh] w-72 flex-col rounded-xl border border-warning/50 bg-bg-overlay/95 p-3 text-xs shadow-xl backdrop-blur-xl md:bottom-6">
      <div className="font-semibold text-warning">Calibration mode</div>
      <p className="mt-1 text-text-secondary">
        Satellite view → drag each pin onto its entrance. {count} moved.
      </p>

      <details className="mt-2 rounded-md border border-border-subtle bg-bg-base/60 p-2">
        <summary className="cursor-pointer font-medium text-text-primary">Check these first</summary>
        <ul className="mt-1 flex flex-col gap-0.5 text-text-secondary">
          {CHECK_FIRST.map((c) => (
            <li key={c.id}>
              <span className="text-text-primary">{getLocationById(c.id)?.name ?? c.id}</span>
              <span className="text-text-muted"> — {c.why}</span>
            </li>
          ))}
        </ul>
      </details>

      <button
        type="button"
        onClick={() => setSnapped(onAutoSnap())}
        className="mt-2 w-full rounded-md border border-warning/60 px-3 py-2 font-semibold text-warning hover:bg-warning/10"
      >
        Auto-snap to OpenStreetMap
      </button>
      {snapped && (
        <div className="mt-2 min-h-0 flex-1 overflow-y-auto rounded-md border border-border-subtle bg-bg-base/60 p-2">
          {snapped.length === 0 ? (
            <p className="text-text-muted">
              No name matches in view. Zoom to ~16 over campus and try again.
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {snapped.map((m) => (
                <li key={m.id} className="leading-snug">
                  <span className="text-text-primary">{m.name}</span>
                  <span className="text-text-muted">
                    {" "}→ “{m.osmName}” · {m.movedMetres} m
                  </span>
                </li>
              ))}
            </ul>
          )}
          {snapped.length > 0 && (
            <p className="mt-2 text-[10px] text-warning">Check each moved pin on satellite before copying.</p>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={count === 0}
        onClick={() => {
          navigator.clipboard?.writeText(json).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="mt-2 w-full rounded-md bg-warning px-3 py-2 font-semibold text-bg-base disabled:opacity-40"
      >
        {copied ? "Copied!" : "Copy fixes"}
      </button>
      <p className="mt-2 text-[10px] text-text-muted">Paste into lib/data/coordOverrides.ts</p>
    </div>
  );
}

function MapBootOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-bg-base">
      <div className="navilag-boot">
        <div className="navilag-boot__plate" />
        <div className="navilag-boot__pin" />
      </div>
    </div>
  );
}

function TiltHint() {
  const seen = useExplorerStore((s) => s.seenTiltHint);
  const markSeen = useExplorerStore((s) => s.markTiltHintSeen);
  // Don't talk over the walkthrough — wait until it's done.
  const tourDone = useExplorerStore((s) => s.seenWalkthrough && !s.walkthroughOpen);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (seen || !tourDone) return;
    const t1 = setTimeout(() => setShow(true), 3200);
    const t2 = setTimeout(() => {
      setShow(false);
      markSeen();
    }, 8200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [seen, markSeen, tourDone]);

  if (!show) return null;
  const touch = typeof window !== "undefined" && "ontouchstart" in window;

  return (
    <button
      type="button"
      onClick={() => {
        setShow(false);
        markSeen();
      }}
      className="navilag-hint absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full border border-border-default bg-bg-overlay/95 px-4 py-2 text-xs font-medium text-text-primary shadow-lg backdrop-blur-xl md:bottom-8"
    >
      <span className="navilag-hint__hand" aria-hidden>
        {touch ? "✌️" : "🖱️"}
      </span>
      {touch ? "Two fingers up/down to tilt · twist to rotate" : "Right-drag to tilt & rotate"}
    </button>
  );
}
