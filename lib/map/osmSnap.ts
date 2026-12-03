/**
 * NaviLag — match our places to OpenStreetMap labels in the loaded tiles
 *
 * Used only in calibration mode (/map?calibrate=1). The vector tiles the
 * map already downloaded carry OSM's named points of interest; if one
 * clearly matches a NaviLag place by name, its position is a better
 * starting point than a hand-placed pin. A person still reviews every
 * suggestion before anything is copied into coordOverrides.ts.
 */

import type { LatLng, Location } from "@/lib/data/types";
import type { MLMap } from "./maplibre";
import { haversineDistance } from "@/lib/utils/distance";

const GENERIC = new Set([
  "the", "of", "and", "hall", "faculty", "building", "unilag", "university",
  "lagos", "centre", "center", "complex", "main", "new", "old", "block",
]);

const norm = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

const distinctive = (s: string) => norm(s).split(" ").filter((w) => w.length > 2 && !GENERIC.has(w));

export type SnapMatch = {
  id: string;
  name: string;
  osmName: string;
  to: LatLng;
  movedMetres: number;
};

type Feature = {
  properties?: Record<string, unknown>;
  geometry?: { type: string; coordinates: unknown };
};

/** Max distance we'll trust a name match over. Beyond this it's probably a namesake. */
const MAX_MOVE_M = 1500;

export function findOsmMatches(map: MLMap, locations: Location[]): SnapMatch[] {
  const style = map.getStyle();
  const src =
    style?.sources?.openmaptiles
      ? "openmaptiles"
      : Object.entries(style?.sources ?? {}).find(([, s]) => s.type === "vector")?.[0];
  if (!src || !map.querySourceFeatures) return [];

  const feats = (map.querySourceFeatures(src, { sourceLayer: "poi" }) as Feature[]).filter(
    (f) => f.geometry?.type === "Point",
  );

  // Dedupe features (tiles overlap) by name + rounded position.
  const pois = new Map<string, { name: string; at: LatLng }>();
  for (const f of feats) {
    const name = String(f.properties?.["name:en"] ?? f.properties?.name ?? "").trim();
    if (!name) continue;
    const [lng, lat] = f.geometry!.coordinates as [number, number];
    pois.set(`${norm(name)}@${lat.toFixed(4)},${lng.toFixed(4)}`, { name, at: { lat, lng } });
  }

  const out: SnapMatch[] = [];
  for (const loc of locations) {
    const names = [loc.name, ...(loc.aliases ?? [])];
    let best: { poi: { name: string; at: LatLng }; score: number; d: number } | null = null;

    for (const poi of pois.values()) {
      const d = haversineDistance(loc.coords, poi.at);
      if (d > MAX_MOVE_M) continue;
      const pn = norm(poi.name);
      const pTokens = distinctive(poi.name);
      let score = 0;
      for (const n of names) {
        const nn = norm(n);
        if (nn === pn) score = Math.max(score, 3);
        const nTokens = distinctive(n);
        if (nTokens.length && nTokens.every((t) => pTokens.includes(t))) score = Math.max(score, 2);
      }
      if (score === 0) continue;
      if (!best || score > best.score || (score === best.score && d < best.d)) best = { poi, score, d };
    }

    if (best && best.d > 8) {
      out.push({
        id: loc.id,
        name: loc.name,
        osmName: best.poi.name,
        to: { lat: +best.poi.at.lat.toFixed(6), lng: +best.poi.at.lng.toFixed(6) },
        movedMetres: Math.round(best.d),
      });
    }
  }
  return out.sort((a, b) => b.movedMetres - a.movedMetres);
}
