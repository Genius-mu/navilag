"use client";

/**
 * Rehydrates the explorer store on the client, bumps the daily streak,
 * auto-checks-in when your GPS dot reaches a place, and shows the
 * "Discovered!" toast. Mounted once in the root layout.
 */

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";

import { useExplorerStore, XP_PER_PLACE } from "@/lib/store/useExplorerStore";
import { useMapStore } from "@/lib/store/useMapStore";
import { LOCATIONS, getLocationById } from "@/lib/data/locations";
import { haversineDistance } from "@/lib/utils/distance";

const AUTO_CHECKIN_M = 45;

export default function ExplorerBoot() {
  const lastUnlock = useExplorerStore((s) => s.lastUnlock);
  const dismiss = useExplorerStore((s) => s.dismissUnlock);
  const userPosition = useMapStore((s) => s.userPosition);

  useEffect(() => {
    Promise.resolve(useExplorerStore.persist.rehydrate()).then(() =>
      useExplorerStore.getState().touchStreak(),
    );
  }, []);

  // Walking past a place counts — no tap needed.
  useEffect(() => {
    if (!userPosition) return;
    const { visited, checkIn } = useExplorerStore.getState();
    for (const loc of LOCATIONS) {
      if (visited[loc.id]) continue;
      if (haversineDistance(userPosition, loc.coords) <= AUTO_CHECKIN_M) {
        checkIn(loc.id);
        break; // one celebration at a time
      }
    }
  }, [userPosition]);

  useEffect(() => {
    if (!lastUnlock) return;
    const t = setTimeout(dismiss, 3800);
    return () => clearTimeout(t);
  }, [lastUnlock, dismiss]);

  const place = lastUnlock ? getLocationById(lastUnlock.locationId) : null;

  return (
    <AnimatePresence>
      {place && (
        <motion.button
          key={lastUnlock?.at}
          type="button"
          onClick={dismiss}
          initial={{ opacity: 0, y: -30, scale: 0.9, rotateX: -40 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          style={{ transformPerspective: 600 }}
          className="fixed left-1/2 top-4 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-warning/40 bg-bg-overlay/95 py-2.5 pl-2.5 pr-4 text-left shadow-2xl backdrop-blur-xl"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-warning text-bg-base">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-warning">
              Discovered · +{XP_PER_PLACE} XP
            </span>
            <span className="max-w-[220px] truncate font-display text-sm font-semibold text-text-primary">
              {place.name}
            </span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
