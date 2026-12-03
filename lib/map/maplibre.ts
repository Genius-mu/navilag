/**
 * NaviLag — MapLibre GL loader + minimal types
 *
 * MapLibre GL is loaded from a pinned CDN build at runtime instead of
 * being bundled. That keeps the ~800 KB WebGL engine out of every other
 * page's JS, and the map page streams it in parallel with its own code.
 *
 * Only the slice of the API we actually call is typed here — enough
 * for TypeScript to catch typos without vendoring the full .d.ts.
 */

export const MAPLIBRE_VERSION = "4.7.1";
// Two CDNs: if the first is down or blocked on a network, try the second.
const CDNS = [
  `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist`,
  `https://cdn.jsdelivr.net/npm/maplibre-gl@${MAPLIBRE_VERSION}/dist`,
];

// ---------------------------------------------------------------------------
// Types (subset)
// ---------------------------------------------------------------------------

export type LngLatLike = [number, number];

export type CameraOptions = {
  center?: LngLatLike;
  zoom?: number;
  pitch?: number;
  bearing?: number;
  duration?: number;
  padding?: number | { top: number; bottom: number; left: number; right: number };
  essential?: boolean;
  curve?: number;
};

export type MapLayer = Record<string, unknown> & { id: string; type: string };

export type MLStyle = {
  sources: Record<string, { type: string } & Record<string, unknown>>;
  layers: MapLayer[];
};

export interface MLMap {
  on(event: string, cb: (e?: unknown) => void): void;
  on(event: string, layerId: string, cb: (e: unknown) => void): void;
  once(event: string, cb: () => void): void;
  off(event: string, cb: (e?: unknown) => void): void;
  remove(): void;
  resize(): void;
  addControl(control: unknown, position?: string): void;
  hasImage(id: string): boolean;
  addImage(id: string, image: { width: number; height: number; data: Uint8Array }): void;
  querySourceFeatures?(sourceId: string, opts?: { sourceLayer?: string }): unknown[];
  getZoom(): number;
  getPitch(): number;
  getBearing(): number;
  getCenter(): { lng: number; lat: number };
  getContainer(): HTMLElement;
  flyTo(opts: CameraOptions): void;
  easeTo(opts: CameraOptions): void;
  jumpTo(opts: CameraOptions): void;
  zoomIn(opts?: { duration?: number }): void;
  zoomOut(opts?: { duration?: number }): void;
  resetNorthPitch(opts?: { duration?: number }): void;
  cameraForBounds(
    bounds: [LngLatLike, LngLatLike],
    opts?: { padding?: CameraOptions["padding"]; bearing?: number; maxZoom?: number },
  ): { center: { lng: number; lat: number }; zoom: number; bearing: number } | undefined;
  setStyle(style: string | MLStyle, opts?: { diff?: boolean }): void;
  getStyle(): MLStyle;
  isStyleLoaded(): boolean;
  addSource(id: string, source: Record<string, unknown>): void;
  getSource(id: string): { setData(data: unknown): void } | undefined;
  addLayer(layer: MapLayer, beforeId?: string): void;
  getLayer(id: string): unknown;
  removeLayer(id: string): void;
  setPaintProperty(layerId: string, name: string, value: unknown): void;
  setLayoutProperty(layerId: string, name: string, value: unknown): void;
}

export interface MLMarker {
  setLngLat(ll: LngLatLike): MLMarker;
  addTo(map: MLMap): MLMarker;
  remove(): void;
  getElement(): HTMLElement;
  setRotation(deg: number): MLMarker;
  setDraggable(on: boolean): MLMarker;
  getLngLat(): { lng: number; lat: number };
  on(event: "dragend" | "drag" | "dragstart", cb: () => void): MLMarker;
}

export interface MaplibreGL {
  Map: new (opts: Record<string, unknown>) => MLMap;
  Marker: new (opts: {
    element?: HTMLElement;
    anchor?: string;
    pitchAlignment?: "map" | "viewport" | "auto";
    rotationAlignment?: "map" | "viewport" | "auto";
    offset?: [number, number];
    draggable?: boolean;
  }) => MLMarker;
  AttributionControl: new (opts?: { compact?: boolean }) => unknown;
}

declare global {
  interface Window {
    maplibregl?: MaplibreGL;
  }
}

// ---------------------------------------------------------------------------
// Loader — idempotent, shared promise
// ---------------------------------------------------------------------------

let loading: Promise<MaplibreGL> | null = null;

export function loadMaplibre(): Promise<MaplibreGL> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("MapLibre can only load in the browser"));
  }
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (loading) return loading;

  loading = (async () => {
    let lastError: Error | null = null;
    for (const base of CDNS) {
      try {
        return await loadFrom(base);
      } catch (err) {
        lastError = err as Error;
      }
    }
    loading = null; // allow a retry later
    throw lastError ?? new Error("Couldn't download the map engine. Check your connection.");
  })();

  return loading;
}

function loadFrom(base: string): Promise<MaplibreGL> {
  return new Promise<MaplibreGL>((resolve, reject) => {
    document.querySelector("link[data-maplibre]")?.remove();
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${base}/maplibre-gl.css`;
    link.dataset.maplibre = "1";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = `${base}/maplibre-gl.js`;
    script.async = true;
    script.crossOrigin = "anonymous";
    const timer = setTimeout(() => fail(new Error("Map engine download timed out.")), 15000);
    function fail(err: Error) {
      clearTimeout(timer);
      script.remove();
      reject(err);
    }
    script.onload = () => {
      clearTimeout(timer);
      if (window.maplibregl) resolve(window.maplibregl);
      else fail(new Error("MapLibre loaded but did not register"));
    };
    script.onerror = () => fail(new Error("Couldn't download the map engine. Check your connection."));
    document.head.appendChild(script);
  });
}

/** Is WebGL available? Very old phones can't run a vector map. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
