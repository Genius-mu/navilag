/**
 * NaviLag — Map styles and custom layers
 *
 * Basemaps (both free, no API key):
 *   - "dark"      OpenFreeMap vector tiles (OpenStreetMap data)
 *   - "satellite" Esri World Imagery + OpenFreeMap buildings on top
 *
 * Every style switch wipes custom layers, so `installCampusLayers`
 * is re-run on each `style.load`. It is idempotent.
 */

import type { LatLng } from "@/lib/data/types";
import type { MLMap, MLStyle, MapLayer } from "./maplibre";

export type BasemapId = "dark" | "satellite";

const OFM = "https://tiles.openfreemap.org";
const ROUTE_COLOR = "#3b9eff";

export function getStyle(id: BasemapId): string | MLStyle {
  if (id === "dark") return `${OFM}/styles/dark`;

  return {
    version: 8,
    glyphs: `${OFM}/fonts/{fontstack}/{range}.pbf`,
    sources: {
      satellite: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
        attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
      },
      openmaptiles: {
        type: "vector",
        url: `${OFM}/planet`,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [
      { id: "satellite", type: "raster", source: "satellite" },
      {
        id: "road-labels",
        type: "symbol",
        source: "openmaptiles",
        "source-layer": "transportation_name",
        minzoom: 15,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
          "symbol-placement": "line",
        },
        paint: {
          "text-color": "#ffffff",
          "text-halo-color": "rgba(0,0,0,0.75)",
          "text-halo-width": 1.4,
        },
      },
    ],
  } as unknown as MLStyle;
}

/** Find the OpenMapTiles vector source, whatever the style named it. */
function vectorSourceId(map: MLMap): string | null {
  const sources = map.getStyle()?.sources ?? {};
  if (sources.openmaptiles) return "openmaptiles";
  const found = Object.entries(sources).find(([, s]) => s.type === "vector");
  return found ? found[0] : null;
}

const EMPTY_FC = { type: "FeatureCollection", features: [] };

/**
 * Add 3D buildings, the route layers and the focus ring.
 * Safe to call repeatedly.
 */
export function installCampusLayers(map: MLMap, basemap: BasemapId) {
  const style = map.getStyle();
  if (!style) return;

  // --- 3D buildings ---------------------------------------------------
  const src = vectorSourceId(map);
  if (src && !map.getLayer("navilag-buildings-3d")) {
    // Hide the style's own flat building fills; we draw extrusions instead.
    for (const layer of style.layers) {
      if (layer["source-layer"] === "building" && layer.id !== "navilag-buildings-3d") {
        map.setLayoutProperty(layer.id, "visibility", "none");
      }
    }

    // Put buildings under labels so names stay readable.
    const firstSymbol = style.layers.find((l) => l.type === "symbol")?.id;
    const isSat = basemap === "satellite";

    map.addLayer(
      {
        id: "navilag-buildings-3d",
        type: "fill-extrusion",
        source: src,
        "source-layer": "building",
        minzoom: 14.5,
        paint: {
          "fill-extrusion-color": isSat
            ? "#e4e4e7"
            : [
                "interpolate",
                ["linear"],
                ["coalesce", ["get", "render_height"], 6],
                0, "#1b2030",
                12, "#232a3d",
                30, "#2d3650",
              ],
          // Buildings without height data get a believable 2-storey default.
          "fill-extrusion-height": [
            "interpolate", ["linear"], ["zoom"],
            14.5, 0,
            15.5, ["coalesce", ["get", "render_height"], 7],
          ],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": isSat ? 0.55 : 0.92,
          "fill-extrusion-vertical-gradient": true,
        },
      } as MapLayer,
      firstSymbol,
    );
  }

  // --- Focus ring (selected place / destination) -----------------------
  if (!map.getSource("navilag-focus")) {
    map.addSource("navilag-focus", { type: "geojson", data: EMPTY_FC });
    map.addLayer({
      id: "navilag-focus-ring",
      type: "circle",
      source: "navilag-focus",
      paint: {
        "circle-radius": 26,
        "circle-color": ["get", "color"],
        "circle-opacity": 0.12,
        "circle-stroke-color": ["get", "color"],
        "circle-stroke-width": 2,
        "circle-stroke-opacity": 0.7,
        "circle-pitch-alignment": "map",
      },
    } as MapLayer);
  }

  // --- Route --------------------------------------------------------------
  if (!map.getSource("navilag-route")) {
    map.addSource("navilag-route", { type: "geojson", data: EMPTY_FC, lineMetrics: true });
    map.addSource("navilag-connector", { type: "geojson", data: EMPTY_FC });

    map.addLayer({
      id: "navilag-connector",
      type: "line",
      source: "navilag-connector",
      layout: { "line-cap": "round" },
      paint: {
        "line-color": ROUTE_COLOR,
        "line-width": 3,
        "line-opacity": 0.8,
        "line-dasharray": [0.5, 2],
      },
    } as MapLayer);

    map.addLayer({
      id: "navilag-route-casing",
      type: "line",
      source: "navilag-route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#04121f",
        "line-width": ["interpolate", ["linear"], ["zoom"], 15, 8, 19, 16],
        "line-opacity": 0.75,
      },
    } as MapLayer);

    map.addLayer({
      id: "navilag-route-line",
      type: "line",
      source: "navilag-route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-width": ["interpolate", ["linear"], ["zoom"], 15, 4.5, 19, 10],
        // Gradient from where you are (cyan) to where you're going (blue)
        "line-gradient": [
          "interpolate", ["linear"], ["line-progress"],
          0, "#22d3ee",
          1, ROUTE_COLOR,
        ],
      },
    } as MapLayer);

    map.addLayer({
      id: "navilag-route-flow",
      type: "line",
      source: "navilag-route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["linear"], ["zoom"], 15, 2, 19, 4],
        "line-opacity": 0.85,
        "line-dasharray": [0, 4, 3],
      },
    } as MapLayer);
  }
}

// ---------------------------------------------------------------------------
// Data setters
// ---------------------------------------------------------------------------

const toLngLat = (p: LatLng): [number, number] => [p.lng, p.lat];

export function setRouteData(
  map: MLMap,
  geometry: LatLng[] | null,
  ends?: { from?: LatLng | null; to?: LatLng | null },
) {
  const route = map.getSource("navilag-route");
  const connector = map.getSource("navilag-connector");
  if (!route || !connector) return;

  if (!geometry || geometry.length < 2) {
    route.setData(EMPTY_FC);
    connector.setData(EMPTY_FC);
    return;
  }

  route.setData({
    type: "Feature",
    properties: {},
    geometry: { type: "LineString", coordinates: geometry.map(toLngLat) },
  });

  // Dashed "last metres" from the path network to the actual door,
  // and from the user's dot onto the path.
  const lines: [number, number][][] = [];
  if (ends?.from) lines.push([toLngLat(ends.from), toLngLat(geometry[0])]);
  if (ends?.to) lines.push([toLngLat(geometry[geometry.length - 1]), toLngLat(ends.to)]);
  connector.setData({
    type: "FeatureCollection",
    features: lines.map((coordinates) => ({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates },
    })),
  });
}

export function setFocusData(map: MLMap, point: LatLng | null, color = ROUTE_COLOR) {
  const src = map.getSource("navilag-focus");
  if (!src) return;
  src.setData(
    point
      ? {
          type: "Feature",
          properties: { color },
          geometry: { type: "Point", coordinates: toLngLat(point) },
        }
      : EMPTY_FC,
  );
}

// ---------------------------------------------------------------------------
// Animated "marching" dashes along the route
// ---------------------------------------------------------------------------

const DASH_SEQUENCE: number[][] = [
  [0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1],
  [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3],
  [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5],
];

export function startRouteFlow(map: MLMap): () => void {
  let step = -1;
  let raf = 0;
  let last = 0;
  const tick = (t: number) => {
    if (t - last > 60) {
      last = t;
      const next = Math.floor(t / 60) % DASH_SEQUENCE.length;
      if (next !== step && map.getLayer("navilag-route-flow")) {
        map.setPaintProperty("navilag-route-flow", "line-dasharray", DASH_SEQUENCE[next]);
        step = next;
      }
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/** Compass bearing in degrees from a → b (0 = north, clockwise). */
export function bearingBetween(a: LatLng, b: LatLng): number {
  const toRad = Math.PI / 180;
  const y = Math.sin((b.lng - a.lng) * toRad) * Math.cos(b.lat * toRad);
  const x =
    Math.cos(a.lat * toRad) * Math.sin(b.lat * toRad) -
    Math.sin(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.cos((b.lng - a.lng) * toRad);
  return ((Math.atan2(y, x) / toRad) + 360) % 360;
}
