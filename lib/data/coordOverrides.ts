/**
 * NaviLag — coordinate corrections
 *
 * Paste the JSON from the map's calibration mode here
 * (open /map?calibrate=1, switch to satellite, drag pins onto the
 * right building entrances, press "Copy fixes").
 *
 * Keys are location ids; values replace the coords in locations.ts.
 * Keep entries here rather than editing locations.ts by hand — it makes
 * corrections reviewable in one diff.
 */

import type { LatLng } from "./types";

export const COORD_OVERRIDES: Record<string, LatLng> = {};
