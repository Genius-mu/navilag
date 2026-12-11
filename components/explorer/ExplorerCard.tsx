"use client";

/**
 * NaviLag — ExplorerCard
 *
 * Your campus progress at a glance: level ring, streak, places found,
 * badges, and today's "spot of the day" — a nudge to go somewhere new.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Flame, MapPin } from "lucide-react";

import {
  hydrateExplorer,
  useExplorerStore,
  computeBadges,
  computeXp,
  levelFromXp,
  spotOfTheDay,
  TOTAL_PLACES,
} from "@/lib/store/useExplorerStore";
import { getCategory } from "@/lib/data/categories";

export default function ExplorerCard({ compact = false }: { compact?: boolean }) {
  useEffect(() => {
    void hydrateExplorer();
  }, []);
  const visited = useExplorerStore((s) => s.visited);
  const streak = useExplorerStore((s) => s.streak);
  const bestStreak = useExplorerStore((s) => s.bestStreak);

  // Avoid SSR/client mismatch: local progress only renders after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const found = mounted ? Object.keys(visited).length : 0;
  const xp = mounted ? computeXp(visited, streak) : 0;
  const { level, into, span } = levelFromXp(xp);
  const badges = computeBadges(mounted ? visited : {}, mounted ? bestStreak : 0);
  // Seeded by the visitor's local date — computed after mount so the
  // server's (UTC) day never mismatches the client's.
  const spot = spotOfTheDay(mounted ? undefined : "ssr");
  const spotCat = getCategory(spot.category);

  const R = 34;
  const C = 2 * Math.PI * R;
  const pct = into / span;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border-default bg-bg-elevated p-5 md:p-7">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #fbbf24, transparent)" }}
      />

      <div className="relative flex items-center gap-5">
        {/* Level ring */}
        <div className="relative h-[84px] w-[84px] shrink-0">
          <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
            <circle cx="40" cy="40" r={R} fill="none" stroke="var(--border-default)" strokeWidth="7" />
            <motion.circle
              cx="40"
              cy="40"
              r={R}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - pct) }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center leading-none">
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-text-muted">Lvl</div>
              <div className="font-display text-2xl font-bold text-text-primary tabular">{level}</div>
            </div>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-3 gap-2">
          <Stat value={found} sub={`/ ${TOTAL_PLACES}`} label="Found" />
          <Stat value={xp} label="XP" />
          <Stat
            value={mounted ? streak : 0}
            label="Streak"
            icon={<Flame className={`h-3.5 w-3.5 ${streak > 0 ? "text-warning" : "text-text-muted"}`} />}
          />
        </div>
      </div>

      {/* Badges */}
      <div className="relative mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {badges.map((b) => (
          <div
            key={b.id}
            title={`${b.name} — ${b.hint}`}
            className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-xl border text-xl transition-all ${
              b.unlocked
                ? "border-warning/50 bg-warning/10"
                : "border-border-subtle bg-bg-base/60 grayscale"
            }`}
          >
            <span className={b.unlocked ? "" : "opacity-35"}>{b.emoji}</span>
            {!b.unlocked && b.progress > 0 && (
              <span
                className="absolute inset-x-1.5 bottom-1 h-0.5 rounded-full bg-warning/70"
                style={{ transform: `scaleX(${b.progress})`, transformOrigin: "left" }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Spot of the day */}
      {!compact && (
        <Link
          href={`/map?id=${spot.id}`}
          className="group relative mt-5 flex items-center gap-3 rounded-2xl border border-border-default bg-bg-base/60 p-3 transition-colors hover:border-warning/50"
        >
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
            style={{
              color: `var(${spotCat.colorVar})`,
              background: `color-mix(in srgb, var(${spotCat.colorVar}) 16%, transparent)`,
            }}
          >
            <MapPin className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-warning">
              Spot of the day
            </span>
            <span className="block truncate font-display text-base font-semibold text-text-primary">
              {spot.name}
            </span>
          </span>
          <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-warning" />
        </Link>
      )}
    </div>
  );
}

function Stat({
  value,
  sub,
  label,
  icon,
}: {
  value: number;
  sub?: string;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-base/50 px-2.5 py-2">
      <div className="flex items-baseline gap-1">
        {icon}
        <span className="font-display text-xl font-semibold text-text-primary tabular">{value}</span>
        {sub && <span className="text-[10px] text-text-muted tabular">{sub}</span>}
      </div>
      <div className="text-[10px] uppercase tracking-[0.14em] text-text-muted">{label}</div>
    </div>
  );
}
