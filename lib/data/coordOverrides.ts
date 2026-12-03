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
 *
 * 3 Dec 2026 — first pass from OpenStreetMap (named buildings/halls on
 * the UNILAG campus, queried via Overpass). Cross-checked against
 * independent facts: Senate House's address is Otunba Payne Street,
 * Moremi Hall is on Tafawa Balewa Way, Queen Amina Hall sits next to
 * the Education building, and Jelili Omotola Hall is the Multipurpose
 * Hall. Entries marked "near X" are small spots (print hubs, cab parks,
 * a buttery) moved along with the building they belong to — they keep
 * their old offset from it, so they're approximate (±50 m).
 */

import type { LatLng } from "./types";

export const COORD_OVERRIDES: Record<string, LatLng> = {
  // Faculties (OSM building/campus centroids)
  "faculty-of-science": { lat: 6.515248, lng: 3.399371 },
  "faculty-of-arts": { lat: 6.518105, lng: 3.397928 },
  "faculty-of-engineering": { lat: 6.517798, lng: 3.399647 },
  "faculty-of-law": { lat: 6.520522, lng: 3.398972 },
  "faculty-of-social-sciences": { lat: 6.515943, lng: 3.391074 },
  "faculty-of-education": { lat: 6.516378, lng: 3.3859 },
  "faculty-of-management-sciences": { lat: 6.520686, lng: 3.399578 },
  "faculty-of-environmental-sciences": { lat: 6.51789, lng: 3.387279 },
  "distance-learning-institute": { lat: 6.511912, lng: 3.392659 },

  // Halls of residence
  "jaja-hall": { lat: 6.516237, lng: 3.398037 },
  "mariere-hall": { lat: 6.518014, lng: 3.398056 },
  "moremi-hall": { lat: 6.517509, lng: 3.39677 },
  "new-hall": { lat: 6.519969, lng: 3.3926 },
  "amina-hall": { lat: 6.515263, lng: 3.385698 },
  "kofo-ademola-hall": { lat: 6.515584, lng: 3.386845 },

  // Core buildings
  "main-library": { lat: 6.520112, lng: 3.399812 },
  "senate-building": { lat: 6.519611, lng: 3.398852 },
  "main-auditorium": { lat: 6.519164, lng: 3.399509 },
  "health-centre": { lat: 6.514542, lng: 3.396545 },
  "sofoluwe-cits": { lat: 6.518214, lng: 3.395555 },
  "jelili-omotola-hall": { lat: 6.516748, lng: 3.387404 },
  "afe-babalola-auditorium": { lat: 6.518515, lng: 3.39682 },

  // Small spots moved with their parent building (approximate)
  "moremi-cafeteria": { lat: 6.5173, lng: 3.397 }, // near Moremi Hall
  "senate-cafeteria": { lat: 6.5199, lng: 3.3983 }, // near Senate (offset so pins don't stack)
  "arts-car-park-vendors": { lat: 6.5182, lng: 3.3977 }, // near Arts
  "education-cab-park": { lat: 6.5166, lng: 3.3862 }, // near Education
  "edu-print-hub": { lat: 6.5165, lng: 3.386 }, // near Education
  "dli-print-hub": { lat: 6.5118, lng: 3.3926 }, // near DLI
  "new-hall-cab-drop": { lat: 6.5198, lng: 3.3923 }, // near New Hall
  "new-hall-buttery": { lat: 6.5201, lng: 3.3927 }, // near New Hall
  "new-hall-print-hub": { lat: 6.5201, lng: 3.3928 }, // near New Hall

  // 3 Dec 2026, second pass
  // Gates from car routes off campus (cars can only leave through a gate):
  // University Road meets Akoka Road at the west edge; the south exit runs
  // International School Rd → Olumo St → Iwaya Road ("Iwaya Road axis").
  "main-gate": { lat: 6.51776, lng: 3.3853 },
  "main-gate-shuttle-park": { lat: 6.51785, lng: 3.38575 }, // just inside the Main Gate
  "second-gate": { lat: 6.511182, lng: 3.388355 },
  // OSM: amenity=sports_centre on the west side (pool, cricket oval nearby)
  "sports-centre": { lat: 6.517165, lng: 3.389932 },
  // OSM building "Unilag Cafeteria"
  "main-cafeteria": { lat: 6.519516, lng: 3.39169 },
  // UNILAG: "Tayo Aderinokun Lecture Theatre (near the UNILAG Guest Houses)";
  // OSM Guest House at 6.521826, 3.398930
  "tayo-aderinokun-hall": { lat: 6.5216, lng: 3.3987 },
};
