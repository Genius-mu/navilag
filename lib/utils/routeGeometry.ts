/**
 * NaviLag — Route geometry helpers
 *
 * Pure math, no React. Used by route tracking to answer one question:
 * how far is the user from the line they're supposed to be walking?
 *
 * Everything here uses an equirectangular projection into local metres
 * rather than proper great-circle maths. Over a campus (< 2 km) the
 * error is centimetres, and it makes point-to-segment distance a plain
 * planar calculation instead of a spherical one.
 */

import type { LatLng } from "@/lib/data/types";

const EARTH_RADIUS_M = 6_371_000;
const DEG_TO_RAD = Math.PI / 180;

type LocalPoint = { x: number; y: number };

/**
 * Project a lat/lng into metres relative to an origin. X runs east,
 * Y runs north. Only valid for short distances from the origin.
 */
function toLocalMetres(point: LatLng, origin: LatLng): LocalPoint {
  const latScale = Math.cos(origin.lat * DEG_TO_RAD);
  return {
    x: (point.lng - origin.lng) * DEG_TO_RAD * EARTH_RADIUS_M * latScale,
    y: (point.lat - origin.lat) * DEG_TO_RAD * EARTH_RADIUS_M,
  };
}

/**
 * Shortest distance from point P to the segment AB, in metres.
 * Clamps the projection parameter to [0,1] so we measure to the
 * segment rather than the infinite line it sits on.
 */
function pointToSegmentMetres(
  p: LocalPoint,
  a: LocalPoint,
  b: LocalPoint,
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;

  // Degenerate segment — A and B are the same point
  if (lengthSq === 0) {
    return Math.hypot(p.x - a.x, p.y - a.y);
  }

  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));

  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Shortest distance in metres from `point` to a polyline, measured
 * against every segment. Returns null for a polyline too short to
 * have any segments.
 *
 * O(n) over the route's vertices. A campus walking route is a few
 * hundred points at most, and this runs once per GPS fix — no need
 * for spatial indexing.
 */
export function distanceToPolyline(
  point: LatLng,
  polyline: LatLng[],
): number | null {
  if (polyline.length < 2) return null;

  // Use the point itself as the projection origin: it keeps the
  // local frame centred on the thing we're measuring from.
  const p = { x: 0, y: 0 };
  let shortest = Infinity;

  for (let i = 0; i < polyline.length - 1; i++) {
    const a = toLocalMetres(polyline[i], point);
    const b = toLocalMetres(polyline[i + 1], point);
    const d = pointToSegmentMetres(p, a, b);
    if (d < shortest) shortest = d;
  }

  return shortest === Infinity ? null : shortest;
}

/**
 * Straight-line distance between two points, in metres. Handy for
 * "how far to the destination as the crow flies".
 */
export function haversineMetres(a: LatLng, b: LatLng): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}
