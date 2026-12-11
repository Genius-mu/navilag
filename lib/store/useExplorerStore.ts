"use client";

/**
 * NaviLag — Campus Explorer (engagement layer)
 *
 * Turns walking around campus into light progress:
 *   - Check in at a place when GPS says you're there → +XP, "discovered"
 *   - Daily streak for opening the app on consecutive days
 *   - Badges derived from what you've discovered
 *
 * Everything is local (localStorage). No account needed — freshers get
 * value on the first tap. `skipHydration` avoids SSR mismatches; the
 * <ExplorerBoot/> component rehydrates once on the client.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { LOCATIONS, getLocationById } from "@/lib/data/locations";
import type { CategoryId } from "@/lib/data/types";

export const XP_PER_PLACE = 50;
/** Directions from your location a signed-out visitor gets before sign-in. */
export const FREE_ROUTES = 2;
export const XP_PER_STREAK_DAY = 10;

type ExplorerState = {
  /** locationId → ISO timestamp of first check-in */
  visited: Record<string, string>;
  streak: number;
  bestStreak: number;
  /** YYYY-MM-DD (local) of the last day the app was opened */
  lastActiveDay: string | null;
  /** Whether the "two fingers to tilt" hint has been seen */
  seenTiltHint: boolean;
  /** First-run walkthrough finished or skipped */
  seenWalkthrough: boolean;
  /** Free directions used while signed out (see FREE_ROUTES) */
  freeRoutesUsed: number;
  /** Walkthrough currently showing (not persisted) */
  walkthroughOpen: boolean;
  /** Most recent unlock, for the toast. Not persisted. */
  lastUnlock: { locationId: string; at: number } | null;

  checkIn: (locationId: string) => boolean;
  touchStreak: () => void;
  markTiltHintSeen: () => void;
  openWalkthrough: () => void;
  spendFreeRoute: () => void;
  closeWalkthrough: () => void;
  dismissUnlock: () => void;
  reset: () => void;
};

export function localDay(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const ms = new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime();
  return Math.round(ms / 86_400_000);
}

export const useExplorerStore = create<ExplorerState>()(
  persist(
    (set, get) => ({
      visited: {},
      streak: 0,
      bestStreak: 0,
      lastActiveDay: null,
      seenTiltHint: false,
      seenWalkthrough: false,
      walkthroughOpen: false,
      freeRoutesUsed: 0,
      lastUnlock: null,

      checkIn: (locationId) => {
        if (get().visited[locationId] || !getLocationById(locationId)) return false;
        set((s) => ({
          visited: { ...s.visited, [locationId]: new Date().toISOString() },
          lastUnlock: { locationId, at: Date.now() },
        }));
        return true;
      },

      touchStreak: () => {
        const today = localDay();
        const { lastActiveDay, streak, bestStreak } = get();
        if (lastActiveDay === today) return;
        const gap = lastActiveDay ? daysBetween(lastActiveDay, today) : Infinity;
        const next = gap === 1 ? streak + 1 : 1;
        set({
          lastActiveDay: today,
          streak: next,
          bestStreak: Math.max(bestStreak, next),
        });
      },

      markTiltHintSeen: () => set({ seenTiltHint: true }),
      openWalkthrough: () => set({ walkthroughOpen: true }),
      spendFreeRoute: () => set((s) => ({ freeRoutesUsed: s.freeRoutesUsed + 1 })),
      closeWalkthrough: () => set({ walkthroughOpen: false, seenWalkthrough: true }),
      dismissUnlock: () => set({ lastUnlock: null }),
      reset: () => set({ visited: {}, streak: 0, bestStreak: 0, lastActiveDay: null }),
    }),
    {
      name: "navilag-explorer",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        visited: s.visited,
        streak: s.streak,
        bestStreak: s.bestStreak,
        lastActiveDay: s.lastActiveDay,
        seenTiltHint: s.seenTiltHint,
        seenWalkthrough: s.seenWalkthrough,
        freeRoutesUsed: s.freeRoutesUsed,
      }),
    },
  ),
);

// ---------------------------------------------------------------------------
// Derived stats & badges (pure — easy to use in any component)
// ---------------------------------------------------------------------------

export type Badge = {
  id: string;
  emoji: string;
  name: string;
  hint: string;
  unlocked: boolean;
  progress: number; // 0..1
};

function countIn(visited: Record<string, string>, cats: CategoryId[]): number {
  return Object.keys(visited).filter((id) => {
    const loc = getLocationById(id);
    return loc && cats.includes(loc.category);
  }).length;
}

export function computeBadges(visited: Record<string, string>, bestStreak: number): Badge[] {
  const total = Object.keys(visited).length;
  const defs: Array<Omit<Badge, "unlocked" | "progress"> & { have: number; need: number }> = [
    { id: "first", emoji: "👣", name: "First steps", hint: "Check in anywhere", have: total, need: 1 },
    { id: "faculty", emoji: "🎓", name: "Faculty runner", hint: "4 faculties", have: countIn(visited, ["faculty"]), need: 4 },
    { id: "hostel", emoji: "🛏️", name: "Hall hopper", hint: "3 hostels", have: countIn(visited, ["hostel"]), need: 3 },
    { id: "food", emoji: "🍛", name: "Buka scout", hint: "3 food spots", have: countIn(visited, ["cafeteria"]), need: 3 },
    { id: "books", emoji: "📚", name: "Bookworm", hint: "Visit a library", have: countIn(visited, ["library"]), need: 1 },
    { id: "streak", emoji: "🔥", name: "On fire", hint: "3-day streak", have: bestStreak, need: 3 },
    { id: "legend", emoji: "👑", name: "Akoka legend", hint: "20 places", have: total, need: 20 },
  ];
  return defs.map(({ have, need, ...b }) => ({
    ...b,
    unlocked: have >= need,
    progress: Math.min(1, have / need),
  }));
}

export function computeXp(visited: Record<string, string>, streak: number): number {
  return Object.keys(visited).length * XP_PER_PLACE + streak * XP_PER_STREAK_DAY;
}

/** Levels: 0, 100, 250, 450, 700… (+50 each step) */
export function levelFromXp(xp: number): { level: number; into: number; span: number } {
  let level = 1;
  let floor = 0;
  let span = 100;
  while (xp >= floor + span) {
    floor += span;
    span += 50;
    level += 1;
  }
  return { level, into: xp - floor, span };
}

/** Deterministic "spot of the day" — same for everyone on a given day. */
export function spotOfTheDay(day = localDay()) {
  const pool = LOCATIONS.filter((l) => l.category !== "admin");
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

export const TOTAL_PLACES = LOCATIONS.length;

// ---------------------------------------------------------------------------
// Rehydration
// ---------------------------------------------------------------------------
// The store uses skipHydration (server and first client render agree on
// defaults). Pages that read it call hydrateExplorer() in an effect, so the
// saved state (visits, streak, free routes used) loads straight away there,
// while pages that never touch the explorer don't pay for it.
let hydration: Promise<void> | null = null;
export function hydrateExplorer(): Promise<void> {
  if (!hydration) {
    hydration = Promise.resolve(useExplorerStore.persist.rehydrate()).then(() => {
      useExplorerStore.getState().touchStreak();
    });
  }
  return hydration;
}
