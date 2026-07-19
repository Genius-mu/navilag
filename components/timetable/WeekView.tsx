"use client";

/**
 * NaviLag — Week View
 *
 * Groups entries by day and renders them as stacked cards. Deliberately
 * NOT a time-grid calendar — on a phone, a grid squeezes 8am–6pm into
 * unreadable slivers. A per-day list is far more usable and matches how
 * students actually think ("what do I have on Tuesday?").
 *
 * Today's column is highlighted. Empty days show a soft placeholder
 * rather than collapsing, so the week's shape stays legible.
 */

import { useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Trash2, ArrowRight, StickyNote } from "lucide-react";
import type { TimetableEntry, DayOfWeek } from "@/lib/types/timetable";
import {
  DAY_NAMES,
  WEEKDAYS,
  formatTime,
  jsDayToIso,
  timeToMinutes,
} from "@/lib/types/timetable";

export default function WeekView({
  entries,
  onDelete,
}: {
  entries: TimetableEntry[];
  onDelete: (id: string) => void;
}) {
  const todayIso = jsDayToIso(new Date().getDay());

  // Include weekend days only if the student actually has classes then
  const hasWeekend = entries.some((e) => e.day_of_week > 5);
  const days: DayOfWeek[] = hasWeekend ? [...WEEKDAYS, 6, 7] : WEEKDAYS;

  return (
    <div className="flex flex-col gap-6">
      {days.map((day) => {
        const dayEntries = entries
          .filter((e) => e.day_of_week === day)
          .sort(
            (a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time),
          );

        return (
          <div key={day}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`font-display text-sm font-semibold tracking-tight ${
                  day === todayIso ? "text-accent" : "text-text-primary"
                }`}
              >
                {DAY_NAMES[day]}
              </span>
              {day === todayIso && (
                <span className="rounded-full border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                  Today
                </span>
              )}
              <span className="text-[11px] text-text-muted tabular">
                · {dayEntries.length}{" "}
                {dayEntries.length === 1 ? "class" : "classes"}
              </span>
            </div>

            {dayEntries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border-subtle px-3 py-3 text-xs text-text-muted">
                Nothing scheduled.
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {dayEntries.map((entry) => (
                  <li key={entry.id}>
                    <ClassCard entry={entry} onDelete={onDelete} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ClassCard({
  entry,
  onDelete,
}: {
  entry: TimetableEntry;
  onDelete: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
      {/* Time rail */}
      <div className="w-16 shrink-0 border-r border-border-subtle pr-3 text-right">
        <div className="font-display text-xs font-semibold tabular text-text-primary">
          {formatTime(entry.start_time)}
        </div>
        <div className="mt-0.5 text-[10px] tabular text-text-muted">
          {formatTime(entry.end_time)}
        </div>
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className="font-display text-sm font-medium tabular text-text-primary">
          {entry.course_code}
        </div>
        {entry.course_title && (
          <div className="mt-0.5 truncate text-xs text-text-secondary">
            {entry.course_title}
          </div>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-muted">
          {entry.venue_text && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {entry.venue_text}
            </span>
          )}
          {entry.note && (
            <span className="inline-flex items-center gap-1">
              <StickyNote className="h-3 w-3" />
              {entry.note}
            </span>
          )}
        </div>

        {entry.location_id && (
          <Link
            href={`/map?id=${entry.location_id}`}
            className="group mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
          >
            Show on map
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* Delete */}
      <div className="shrink-0">
        {confirming ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="rounded-md border border-danger/40 bg-danger/10 px-2 py-1 text-[10px] font-medium text-danger transition-colors hover:bg-danger/20"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md px-2 py-1 text-[10px] text-text-muted transition-colors hover:text-text-secondary"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="grid h-7 w-7 place-items-center rounded-md text-text-muted transition-colors hover:bg-bg-hover hover:text-danger"
            aria-label={`Remove ${entry.course_code}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
