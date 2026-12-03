/**
 * NaviLag — UNILAG location dataset
 *
 * Akoka campus, University of Lagos.
 *
 * COORDINATES NOTE
 * ----------------
 * These coordinates are seeded from OpenStreetMap data of UNILAG and
 * are accurate to within ~30m for most entries. Before shipping, walk
 * through with a GPS app (or check Google Maps satellite view) and
 * refine any that feel off. Fields you'll commonly tweak:
 *   - coords (most important)
 *   - shortDescription / description (campus knowledge)
 *   - contains (rooms, halls, departments inside)
 *   - aliases (what people actually call it)
 *
 * IDs are slugs and are PERMANENT — once a location ships with an id,
 * don't rename it (favorites, shared URLs, route history all break).
 * If you need to "rename", add an alias and update name only.
 */

import type { Location } from "./types";
import { COORD_OVERRIDES } from "./coordOverrides";

const RAW_LOCATIONS: Location[] = [
  // -------------------------------------------------------------------
  // FACULTIES
  // -------------------------------------------------------------------
  {
    id: "faculty-of-science",
    name: "Faculty of Science",
    aliases: ["fac sci", "science faculty", "fos"],
    category: "faculty",
    coords: { lat: 6.5179, lng: 3.3984 },
    shortDescription:
      "Home to Physics, Chemistry, Biology, Mathematics and Computer Science.",
    description:
      "One of the largest faculties on campus. Houses lecture theatres, labs and the departmental offices for Physics, Chemistry, Botany, Zoology, Microbiology, Cell Biology & Genetics, Marine Sciences, Mathematics, and Computer Sciences.",
    faculty: "Science",
    contains: [
      "Department of Physics",
      "Department of Chemistry",
      "Department of Mathematics",
      "Department of Computer Sciences",
      "Department of Microbiology",
    ],
    freshersPick: true,
    image: "/locations/faculty-of-science.jpg",
  },
  {
    id: "faculty-of-arts",
    name: "Faculty of Arts",
    aliases: ["arts faculty", "foa"],
    category: "faculty",
    coords: { lat: 6.5167, lng: 3.3973 },
    shortDescription:
      "English, History, Philosophy, Linguistics, and language departments.",
    faculty: "Arts",
    contains: [
      "Department of English",
      "Department of History & Strategic Studies",
      "Department of Philosophy",
      "Department of Linguistics, African & Asian Studies",
    ],
    freshersPick: true,
  },
  {
    id: "faculty-of-engineering",
    name: "Faculty of Engineering",
    aliases: ["engr", "engineering", "engr faculty", "fac engr"],
    category: "faculty",
    coords: { lat: 6.5174, lng: 3.3956 },
    shortDescription:
      "Civil, Mechanical, Electrical, Chemical, and other engineering disciplines.",
    faculty: "Engineering",
    contains: [
      "Civil & Environmental Engineering",
      "Mechanical Engineering",
      "Electrical & Electronics Engineering",
      "Chemical & Petroleum Engineering",
      "Systems Engineering",
    ],
    freshersPick: true,
  },
  {
    id: "faculty-of-law",
    name: "Faculty of Law",
    aliases: ["law faculty"],
    category: "faculty",
    coords: { lat: 6.5159, lng: 3.3979 },
    shortDescription: "Faculty of Law and its moot court.",
    faculty: "Law",
    freshersPick: true,
  },
  {
    id: "faculty-of-social-sciences",
    name: "Faculty of Social Sciences",
    aliases: ["soc sci", "fass", "social sciences"],
    category: "faculty",
    coords: { lat: 6.5163, lng: 3.3968 },
    shortDescription:
      "Economics, Sociology, Political Science, Psychology and Mass Communication.",
    faculty: "Social Sciences",
    contains: [
      "Department of Economics",
      "Department of Mass Communication",
      "Department of Political Science",
      "Department of Sociology",
      "Department of Psychology",
    ],
    freshersPick: true,
  },
  {
    id: "faculty-of-education",
    name: "Faculty of Education",
    aliases: ["edu faculty", "education"],
    category: "faculty",
    coords: { lat: 6.5187, lng: 3.3975 },
    shortDescription: "Faculty of Education and its teaching laboratories.",
    faculty: "Education",
  },
  {
    id: "faculty-of-management-sciences",
    name: "Faculty of Management Sciences",
    aliases: ["fms", "management", "business school"],
    category: "faculty",
    coords: { lat: 6.5171, lng: 3.3992 },
    shortDescription:
      "Business Administration, Accounting, Finance and Actuarial Science.",
    faculty: "Management Sciences",
  },
  {
    id: "faculty-of-environmental-sciences",
    name: "Faculty of Environmental Sciences",
    aliases: ["env sci", "environmental"],
    category: "faculty",
    coords: { lat: 6.5191, lng: 3.3961 },
    shortDescription:
      "Architecture, Urban & Regional Planning, Building, Estate Management.",
    faculty: "Environmental Sciences",
  },
  {
    id: "distance-learning-institute",
    name: "Distance Learning Institute",
    aliases: ["dli"],
    category: "faculty",
    coords: { lat: 6.5198, lng: 3.4002 },
    shortDescription:
      "UNILAG's part-time and distance learning programmes.",
  },

  // -------------------------------------------------------------------
  // HOSTELS
  // -------------------------------------------------------------------
  {
    id: "jaja-hall",
    name: "Jaja Hall",
    aliases: ["jaja", "jaja hostel", "jaa hostel"],
    category: "hostel",
    coords: { lat: 6.5152, lng: 3.3961 },
    shortDescription: "Male undergraduate hall of residence.",
    freshersPick: true,
  },
  {
    id: "mariere-hall",
    name: "Mariere Hall",
    aliases: ["mariere", "mariere hostel"],
    category: "hostel",
    coords: { lat: 6.5145, lng: 3.3967 },
    shortDescription: "Male undergraduate hall of residence.",
  },
  {
    id: "moremi-hall",
    name: "Moremi Hall",
    aliases: ["moremi", "moremi hostel"],
    category: "hostel",
    coords: { lat: 6.5188, lng: 3.4014 },
    shortDescription: "Female undergraduate hall of residence.",
    freshersPick: true,
  },
  {
    id: "new-hall",
    name: "New Hall",
    aliases: ["new", "fagunwa", "new hall hostel"],
    category: "hostel",
    coords: { lat: 6.5201, lng: 3.4008 },
    shortDescription:
      "Female hall of residence, also known as Fagunwa Hall.",
  },
  {
    id: "amina-hall",
    name: "Queen Amina Hall",
    aliases: ["amina", "queen amina"],
    category: "hostel",
    coords: { lat: 6.5195, lng: 3.4021 },
    shortDescription: "Female undergraduate hall of residence.",
  },
  {
    id: "kofo-ademola-hall",
    name: "Kofoworola Ademola Hall",
    aliases: ["kofo", "kofo ademola", "kofo hall"],
    category: "hostel",
    coords: { lat: 6.5183, lng: 3.4007 },
    shortDescription: "Female postgraduate hall of residence.",
  },

  // -------------------------------------------------------------------
  // LIBRARIES
  // -------------------------------------------------------------------
  {
    id: "main-library",
    name: "Main Library",
    aliases: ["library", "central library", "the library"],
    category: "library",
    coords: { lat: 6.5172, lng: 3.3988 },
    shortDescription:
      "The university's central library — study halls, e-resources, archives.",
    hours: "Mon–Fri · 8:00–22:00 · Sat 9:00–17:00",
    freshersPick: true,
    image: "/locations/main-library.jpg",
  },

  // -------------------------------------------------------------------
  // ADMIN / LANDMARKS
  // -------------------------------------------------------------------
  {
    id: "senate-building",
    name: "Senate Building",
    aliases: ["senate", "admin block", "senate block"],
    category: "admin",
    coords: { lat: 6.5169, lng: 3.3995 },
    shortDescription:
      "The main administrative building — Vice-Chancellor's office, registry, and senate chamber.",
    freshersPick: true,
    image: "/locations/senate-building.jpg",
  },
  {
    id: "main-auditorium",
    name: "J.F. Ade-Ajayi Auditorium",
    aliases: ["main auditorium", "ade-ajayi", "main aud", "matriculation"],
    category: "admin",
    coords: { lat: 6.5176, lng: 3.3998 },
    shortDescription:
      "The university's main auditorium — convocations, matriculations, public lectures.",
  },
  {
    id: "bursary",
    name: "Bursary",
    aliases: ["bursary office", "fees"],
    category: "admin",
    coords: { lat: 6.5168, lng: 3.3991 },
    shortDescription: "School fees, payments and financial admin.",
    hours: "Mon–Fri · 8:00–16:00",
  },

  // -------------------------------------------------------------------
  // MEDICAL
  // -------------------------------------------------------------------
  {
    id: "health-centre",
    name: "University Health Centre",
    aliases: ["health centre", "clinic", "medical centre", "sick bay"],
    category: "medical",
    coords: { lat: 6.5158, lng: 3.4001 },
    shortDescription:
      "Primary healthcare for students and staff. 24-hour emergency.",
    hours: "Open 24 hours · Emergency anytime",
    freshersPick: true,
  },

  // -------------------------------------------------------------------
  // SPORTS
  // -------------------------------------------------------------------
  {
    id: "sports-centre",
    name: "Sports Centre",
    aliases: ["sports complex", "stadium", "field"],
    category: "sports",
    coords: { lat: 6.5142, lng: 3.3982 },
    shortDescription:
      "The main sports centre — track, football pitch, basketball and tennis courts.",
  },

  // -------------------------------------------------------------------
  // FOOD
  // -------------------------------------------------------------------
  {
    id: "main-cafeteria",
    name: "Main Cafeteria",
    aliases: ["main caf", "students caf", "cafeteria"],
    category: "cafeteria",
    coords: { lat: 6.5165, lng: 3.3974 },
    shortDescription: "Affordable meals — central student cafeteria.",
    hours: "Mon–Sat · 7:00–21:00",
    freshersPick: true,
  },
  {
    id: "moremi-cafeteria",
    name: "Moremi Cafeteria",
    aliases: ["moremi caf"],
    category: "cafeteria",
    coords: { lat: 6.5186, lng: 3.4017 },
    shortDescription:
      "Cafeteria attached to Moremi Hall — open to all students.",
  },

  // -------------------------------------------------------------------
  // LANDMARKS
  // -------------------------------------------------------------------
  {
    id: "main-gate",
    name: "UNILAG Main Gate (Akoka)",
    aliases: ["main gate", "akoka gate", "front gate", "campus gate"],
    category: "landmark",
    coords: { lat: 6.5147, lng: 3.3946 },
    shortDescription:
      "The main entrance from Akoka. Most students enter here.",
    freshersPick: true,
  },
  {
    id: "second-gate",
    name: "Second Gate",
    aliases: ["2nd gate", "back gate"],
    category: "landmark",
    coords: { lat: 6.5212, lng: 3.4029 },
    shortDescription: "Secondary entrance to campus.",
  },

  // -------------------------------------------------------------------
  // FRESHER SCREENING & REGISTRATION HUBS
  // -------------------------------------------------------------------
  {
    id: "sofoluwe-cits",
    name: "Adetokunbo Babatunde Sofoluwe CITS Centre",
    aliases: ["cits", "cits centre", "biometrics centre", "ict centre", "sofoluwe cits"],
    category: "admin",
    coords: { lat: 6.5175, lng: 3.399 },
    shortDescription: "UNILAG ICT & Biometric Capture Hub for Fresher Screening.",
    description:
      "The main centre for student online registration, ICT operations, and initial biometric captures during fresher screening.",
    freshersPick: true,
    tags: ["screening", "biometrics", "cits", "ict", "registration"],
  },
  {
    id: "jelili-omotola-hall",
    name: "Jelili Omotola Multipurpose Hall",
    aliases: ["multipurpose hall", "mph", "jelili hall", "screening hall"],
    category: "admin",
    coords: { lat: 6.5181, lng: 3.3995 },
    shortDescription:
      "Central venue for toxicology tests, document verification & matriculation.",
    description:
      "High-capacity multipurpose complex where freshers conduct toxicology screening, clearance document verification, and attend matriculation events.",
    freshersPick: true,
    tags: ["screening", "toxicology", "verification", "clearance", "matriculation"],
  },

  // -------------------------------------------------------------------
  // CRITICAL LECTURE THEATRES & GST HUBS
  // -------------------------------------------------------------------
  {
    id: "tayo-aderinokun-hall",
    name: "Tayo Aderinokun Lecture Hall",
    aliases: ["tayo aderinokun", "tayo hall", "aderinokun hall"],
    category: "faculty",
    coords: { lat: 6.5165, lng: 3.3965 },
    shortDescription: "Major lecture auditorium near Faculty of Social Sciences.",
    description:
      "High-capacity lecture theatre hosting 100-level GST courses, general lectures, and faculty symposia.",
    freshersPick: true,
    tags: ["gst", "lecture hall", "100-level", "auditorium"],
  },
  {
    id: "afe-babalola-auditorium",
    name: "Afe Babalola Auditorium",
    aliases: ["afe babalola", "afe hall", "babalola hall"],
    category: "faculty",
    coords: { lat: 6.517, lng: 3.3977 },
    shortDescription: "Prominent lecture and event auditorium.",
    description:
      "A major campus hall used for large combined lecture cohorts (GST), inaugural lectures, and student conferences.",
    freshersPick: true,
    tags: ["gst", "auditorium", "lecture hall"],
  },
  {
    id: "gst-complex",
    name: "General Studies (GST) Lecture Complex",
    aliases: ["gst hall", "gst complex", "gst 102", "gst 105"],
    category: "faculty",
    coords: { lat: 6.5178, lng: 3.397 },
    shortDescription:
      "Central hub for university-wide General Studies (GST) lectures.",
    description:
      "Dedicated lecture hall complex where first-year students across all faculties take compulsory GST courses.",
    freshersPick: true,
    tags: ["gst", "general studies", "100-level", "lecture hall"],
  },

  // -------------------------------------------------------------------
  // CAB & SHUTTLE DROP PINS
  // -------------------------------------------------------------------
  {
    id: "main-gate-shuttle-park",
    name: "Main Gate Shuttle Park & Cab Stand",
    aliases: ["shuttle park", "main gate cabs", "campus cab drop", "main gate bus stop"],
    category: "landmark",
    coords: { lat: 6.5149, lng: 3.3948 },
    shortDescription: "Primary drop-off point for intra-campus shuttles and Akoka taxis.",
    description:
      "Where off-campus campus cabs, shuttles, and buses drop off students entering through the Main Gate.",
    freshersPick: true,
    tags: ["shuttle", "cab drop", "bus stop", "transport"],
  },
  {
    id: "new-hall-cab-drop",
    name: "New Hall Cab Drop & Bus Stop",
    aliases: ["new hall drop", "fagunwa drop", "new hall bus stop"],
    category: "landmark",
    coords: { lat: 6.52, lng: 3.4005 },
    shortDescription: "Shuttle and cab drop-off right outside New Hall complex.",
    description:
      "Direct shuttle stop servicing New Hall, Moremi, and DLI student traffic.",
    freshersPick: true,
    tags: ["shuttle", "cab drop", "bus stop", "new hall"],
  },
  {
    id: "education-cab-park",
    name: "Education Cab & Shuttle Park",
    aliases: ["edu cab drop", "education bus stop", "edu shuttle park"],
    category: "landmark",
    coords: { lat: 6.5186, lng: 3.3972 },
    shortDescription: "Central campus shuttle junction near Faculty of Education.",
    description:
      "Key cab drop location connecting the northern academic zone, Education, and Science faculties.",
    tags: ["shuttle", "cab drop", "bus stop", "transport"],
  },

  // -------------------------------------------------------------------
  // CAMPUS SURVIVAL PINS — FOOD & CHILL
  // -------------------------------------------------------------------
  {
    id: "new-hall-buttery",
    name: "New Hall Buttery & Shopping Complex",
    aliases: ["new hall buttery", "new hall shops", "buttery"],
    category: "cafeteria",
    coords: { lat: 6.5203, lng: 3.4009 },
    shortDescription: "Bustling student food courts, snack shops, and late-night snacks.",
    description:
      "Popular food and retail hub inside New Hall offering cooked meals, pastries, cold drinks, and daily necessities.",
    freshersPick: true,
    tags: ["food", "chill", "snacks", "buttery", "drinks"],
  },
  {
    id: "arts-car-park-vendors",
    name: "Faculty of Arts Car Park Food Vendors",
    aliases: ["arts vendors", "arts food", "arts car park food"],
    category: "cafeteria",
    coords: { lat: 6.5168, lng: 3.3971 },
    shortDescription: "Shaded food kiosks for quick lunches between lectures.",
    description:
      "A favorite spot for students to grab affordable rice, swallow, shawarma, and drinks between classes.",
    tags: ["food", "chill", "lunch", "vendors"],
  },
  {
    id: "senate-cafeteria",
    name: "Senate Building Cafeteria",
    aliases: ["senate caf", "senate food", "staff caf"],
    category: "cafeteria",
    coords: { lat: 6.517, lng: 3.3994 },
    shortDescription: "Air-conditioned cafeteria behind the Senate Building.",
    description:
      "Offers a serene dining space with affordable lunch options for staff and students.",
    tags: ["food", "chill", "dining"],
  },

  // -------------------------------------------------------------------
  // CAMPUS SURVIVAL PINS — DOCUMENT PREP & PRINTING
  // -------------------------------------------------------------------
  {
    id: "dli-print-hub",
    name: "DLI Express Printing & Cybercafe Hub",
    aliases: ["dli photocopy", "dli print shop", "dli cybercafe"],
    category: "admin",
    coords: { lat: 6.5197, lng: 3.4001 },
    shortDescription: "Fast document printing, photocopying, and passport photo hub.",
    description:
      "Crucial spot for freshers needing quick document photocopies, screening printouts, and passport photography near DLI.",
    freshersPick: true,
    tags: ["photocopy", "printing", "document prep", "cybercafe"],
  },
  {
    id: "edu-print-hub",
    name: "Faculty of Education Business & Print Centre",
    aliases: ["edu photocopy", "edu print shop", "education printing"],
    category: "admin",
    coords: { lat: 6.5188, lng: 3.3976 },
    shortDescription: "Reliable photocopying, printing, and binding services.",
    description:
      "High-speed document printing and binding hub serving Education and Science students.",
    tags: ["photocopy", "printing", "document prep"],
  },
  {
    id: "new-hall-print-hub",
    name: "New Hall Document & Photocopy Centre",
    aliases: ["new hall photocopy", "new hall print", "new hall cybercafe"],
    category: "admin",
    coords: { lat: 6.5202, lng: 3.401 },
    shortDescription: "Late-night document printing and photocopy centre inside New Hall.",
    description:
      "Offers quick document prep, printing, laminating, and scanning for hostellites.",
    tags: ["photocopy", "printing", "document prep"],
  },
];

/** Locations with any calibrated coordinates applied. */
export const LOCATIONS: Location[] = RAW_LOCATIONS.map((loc) =>
  COORD_OVERRIDES[loc.id] ? { ...loc, coords: COORD_OVERRIDES[loc.id] } : loc,
);

// ---------------------------------------------------------------------
// Helpers — small, pure, used everywhere
// ---------------------------------------------------------------------

/**
 * O(1) lookup by id. Built once at module load.
 * Used by the store, route-by-id, the detail page, favorites, etc.
 */
const LOCATIONS_BY_ID: Map<string, Location> = new Map(
  LOCATIONS.map((loc) => [loc.id, loc])
);

/**
 * Get a single location by id, or undefined if not found.
 * Prefer this over `LOCATIONS.find()` — it's O(1) instead of O(n).
 */
export function getLocationById(id: string): Location | undefined {
  return LOCATIONS_BY_ID.get(id);
}

/**
 * All locations in a given category, preserving original order.
 */
export function getLocationsByCategory(
  category: Location["category"]
): Location[] {
  return LOCATIONS.filter((loc) => loc.category === category);
}

/**
 * Locations flagged for the freshers page — the essentials a new
 * student needs in their first week.
 */
export function getFreshersPicks(): Location[] {
  return LOCATIONS.filter((loc) => loc.freshersPick);
}

/**
 * The faculty BUILDING for a given faculty name. There's at most one
 * (category === "faculty" + matching `faculty` field). Used by the
 * personalized freshers experience to anchor "your faculty" to a
 * specific map location.
 */
export function getFacultyBuilding(facultyName: string): Location | undefined {
  return LOCATIONS.find(
    (loc) => loc.category === "faculty" && loc.faculty === facultyName
  );
}

/**
 * All locations within `radiusMeters` of the given faculty's building.
 * Returns them sorted nearest-first. Excludes the faculty building itself.
 * If we can't find the faculty building, returns an empty list.
 */
export function getLocationsNearFaculty(
  facultyName: string,
  radiusMeters: number = 500
): Array<Location & { distanceMeters: number }> {
  const facultyBuilding = getFacultyBuilding(facultyName);
  if (!facultyBuilding) return [];

  const origin = facultyBuilding.coords;
  return LOCATIONS.filter((loc) => loc.id !== facultyBuilding.id)
    .map((loc) => ({
      ...loc,
      distanceMeters: haversine(origin, loc.coords),
    }))
    .filter((loc) => loc.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

/**
 * Local haversine — duplicated here to avoid a circular import between
 * locations.ts and utils/distance.ts (which already imports types from
 * this file's neighborhood). Cheap to inline.
 */
function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000; // meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}

/**
 * The geographic center of all locations — used as the initial map
 * center on first load. Calculated once at module load.
 */
export const CAMPUS_CENTER = (() => {
  const sum = LOCATIONS.reduce(
    (acc, loc) => ({
      lat: acc.lat + loc.coords.lat,
      lng: acc.lng + loc.coords.lng,
    }),
    { lat: 0, lng: 0 }
  );
  return {
    lat: sum.lat / LOCATIONS.length,
    lng: sum.lng / LOCATIONS.length,
  };
})();

/**
 * Reasonable default zoom for the campus bounding area.
 * Leaflet zoom levels: ~16 = neighborhood, 17 = campus, 18 = building.
 */
export const CAMPUS_DEFAULT_ZOOM = 16;