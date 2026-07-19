"use client";

/**
 * NaviLag — Next Class card
 *
 * Scans the user's entries for the next upcoming class relative to now,
 * wrapping around to the start of next week if needed. Recomputes every
 * 30s so the countdown stays honest without a heavy timer.
 *
 * If the class has a mapped location_id, offers a direct link to the map.
 */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, MapPin, ArrowRight, CalendarCheck } from "lucide-react";
import type { TimetableEntry, DayOfWeek } from "@/lib/types/timetable";
import {
  DAY_NAMES,
  formatTime,
  jsDayToIso,
  timeToMinutes,
} from "@/lib/types/timetable";

export default function NextClassCard({
  entries,
}: {
  entries: TimetableEntry[];
}) {
  // Tick every 30s so "in 25 min" doesn't go stale
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const next = useMemo(() => findNextClass(entries, now), [entries, now]);

  if (entries.length === 0) return null;

  if (!next) {
    return (
      <div className="rounded-lg border border-border-subtle bg-bg-elevated/40 p-4">
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <CalendarCheck className="h-4 w-4 text-accent" />
          Nothing else scheduled this week. Enjoy it.
        </div>
      </div>
    );
  }

  const { entry, minutesUntil, isToday } = next;

  return (
    <div className="relative overflow-hidden rounded-lg border border-accent/40 bg-accent/5 p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, color-mix(in srgb, var(--accent) 80%, transparent), transparent)",
        }}
      />

      <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-accent">
        Next class
      </div>

      <div className="mt-2 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="font-display text-xl font-semibold tracking-tight text-text-primary">
            {entry.course_code}
          </div>
          {entry.course_title && (
            <div className="mt-0.5 truncate text-xs text-text-secondary">
              {entry.course_title}
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-secondary tabular">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {isToday ? "Today" : DAY_NAMES[entry.day_of_week]}{" "}
              {formatTime(entry.start_time)}
            </span>
            {entry.venue_text && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {entry.venue_text}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-display text-lg font-semibold tabular text-accent">
            {formatCountdown(minutesUntil)}
          </div>
          <div className="text-[10px] text-text-muted">from now</div>
        </div>
      </div>

      {entry.location_id && (
        <Link
          href={`/map?id=${entry.location_id}`}
          className="group mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Show on map
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

// -------------------------------------------------------------------------
// Next-class search
// -------------------------------------------------------------------------

type NextClass = {
  entry: TimetableEntry;
  minutesUntil: number;
  isToday: boolean;
};

/**
 * Walks forward from today through the next 7 days, returning the first
 * class that hasn't started yet. Wraps around the week, so on Friday
 * evening it correctly finds Monday morning's first class.
 */
function findNextClass(entries: TimetableEntry[], now: Date): NextClass | null {
  if (entries.length === 0) return null;

  const todayIso = jsDayToIso(now.getDay());
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  for (let offset = 0; offset < 7; offset++) {
    const day = (((todayIso - 1 + offset) % 7) + 1) as DayOfWeek;

    const candidates = entries
      .filter((e) => e.day_of_week === day)
      .filter((e) => offset > 0 || timeToMinutes(e.start_time) > nowMinutes)
      .sort(
        (a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time),
      );

    if (candidates.length > 0) {
      const entry = candidates[0];
      const minutesUntil =
        offset * 24 * 60 + timeToMinutes(entry.start_time) - nowMinutes;
      return { entry, minutesUntil, isToday: offset === 0 };
    }
  }

  return null;
}

function formatCountdown(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rem = minutes % 60;
    return rem === 0 ? `${hours}h` : `${hours}h ${rem}m`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d`;
}
