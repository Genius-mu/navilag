"use client";

/**
 * NaviLag — First-run walkthrough
 *
 * Four swipeable cards, one idea each, shown once on a student's first
 * visit. Skippable at every step; replayable from the map ("?" button).
 * Swipe, tap the arrows, or use ← → on a keyboard.
 */

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

import { useExplorerStore } from "@/lib/store/useExplorerStore";
import { SearchVisual, TiltVisual, WalkVisual, BadgeVisual } from "@/components/home/ScrollStack";

const STEPS = [
  { title: "Search anything.", line: "Halls, faculties, bukas — even nicknames.", color: "#3b9eff", Visual: SearchVisual },
  { title: "Tilt it in 3D.", line: "Two fingers on the map. Buildings rise.", color: "#a78bfa", Visual: TiltVisual },
  { title: "Walk there.", line: "Tap Directions. Follow the blue line.", color: "#22d3ee", Visual: WalkVisual },
  { title: "Collect campus.", line: "Check in at places. Earn XP and badges.", color: "#fbbf24", Visual: BadgeVisual },
];

// Pages where a welcome tour would get in the way.
const SKIP_PATHS = ["/admin", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/check-email", "/auth"];

export default function Walkthrough() {
  const pathname = usePathname();
  const router = useRouter();
  const open = useExplorerStore((s) => s.walkthroughOpen);
  const openTour = useExplorerStore((s) => s.openWalkthrough);
  const closeTour = useExplorerStore((s) => s.closeWalkthrough);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  // Auto-open once, after the explorer store has rehydrated.
  useEffect(() => {
    if (SKIP_PATHS.some((p) => pathname?.startsWith(p))) return;
    const unsub = useExplorerStore.persist.onFinishHydration?.((s) => {
      if (!s.seenWalkthrough) setTimeout(openTour, 700);
    });
    if (useExplorerStore.persist.hasHydrated?.() && !useExplorerStore.getState().seenWalkthrough) {
      const t = setTimeout(openTour, 700);
      return () => {
        clearTimeout(t);
        unsub?.();
      };
    }
    return () => unsub?.();
    // Only on first mount — not on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  const go = (next: number) => {
    if (next < 0) return;
    if (next >= STEPS.length) return finish(true);
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const finish = (toMap: boolean) => {
    closeTour();
    if (toMap && pathname !== "/map") router.push("/map");
  };

  useEffect(() => {
    if (!open) return;
    // Capture phase + stopPropagation: while the tour is open, these keys
    // belong to it (Escape used to also close the place panel underneath).
    const onKey = (e: KeyboardEvent) => {
      if (!["ArrowRight", "ArrowLeft", "Escape"].includes(e.key)) return;
      e.stopPropagation();
      e.preventDefault();
      if (e.key === "ArrowRight") go(step + 1);
      if (e.key === "ArrowLeft") go(step - 1);
      if (e.key === "Escape") finish(false);
    };
    document.addEventListener("keydown", onKey, true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prev;
    };
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(step + 1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(step - 1);
  };

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="tour"
          role="dialog"
          aria-modal="true"
          aria-label="How NaviLag works"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center"
        >
          <motion.div
            initial={{ y: 60, opacity: 0, rotateX: 18 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            style={{ transformPerspective: 1000 }}
            className="relative w-full max-w-md overflow-hidden rounded-t-3xl border border-border-default bg-bg-elevated shadow-2xl sm:rounded-3xl"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 transition-[background] duration-500"
              style={{
                background: `radial-gradient(90% 60% at 50% 0%, color-mix(in srgb, ${current.color} 26%, transparent), transparent 70%)`,
              }}
            />

            <button
              type="button"
              onClick={() => finish(false)}
              className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-bg-hover hover:text-text-primary"
            >
              Skip <X className="h-3.5 w-3.5" />
            </button>

            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={onDragEnd}
              className="relative cursor-grab touch-pan-y active:cursor-grabbing"
            >
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={step}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -50 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center px-7 pb-4 pt-14 text-center"
                >
                  <div className="pointer-events-none grid h-[230px] w-full place-items-center">
                    <div className="origin-center scale-[0.85]">
                      <current.Visual />
                    </div>
                  </div>
                  <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-text-primary">
                    {current.title}
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary">{current.line}</p>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="relative flex items-center justify-between gap-3 px-6 pb-7 pt-3">
              <button
                type="button"
                onClick={() => go(step - 1)}
                disabled={step === 0}
                aria-label="Previous"
                className="grid h-11 w-11 place-items-center rounded-full border border-border-default text-text-secondary transition-opacity disabled:opacity-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="flex gap-1.5" aria-hidden>
                {STEPS.map((s, i) => (
                  <span
                    key={s.title}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: i === step ? 22 : 6,
                      background: i === step ? current.color : "var(--border-strong)",
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => go(step + 1)}
                className="inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-bg-base transition-transform active:scale-95"
                style={{ background: current.color }}
              >
                {last ? "Let's go" : "Next"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
