"use client";

/**
 * NaviLag — Add Class form
 *
 * Collapsed to a single button until opened, so the page doesn't lead
 * with a wall of inputs. Once open: course, day, times, venue, note.
 *
 * Two pieces of smart-fill do the heavy lifting on entry speed:
 *   - Course autocomplete against the seeded `courses` table. Picking a
 *     match also fills course_title. Typing a non-matching code (e.g. a
 *     200L course) is still accepted — we never block on the catalog.
 *   - Venue autocomplete against LOCATIONS. Picking a match sets
 *     location_id, which is what unlocks the "Show on map" link. Free
 *     text (e.g. "LT3") is fine and just leaves location_id null.
 */

import { useEffect, useMemo, useState } from "react";
import { Plus, X, Loader2, AlertTriangle, Check, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LOCATIONS } from "@/lib/data/locations";
import type { DayOfWeek, NewTimetableEntry } from "@/lib/types/timetable";
import { DAY_SHORT, WEEKDAYS } from "@/lib/types/timetable";

type CourseOption = { code: string; title: string };

export default function AddClassForm({
  onAdd,
}: {
  onAdd: (entry: NewTimetableEntry) => Promise<boolean>;
}) {
  const supabase = createClient();

  const [isOpen, setIsOpen] = useState(false);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [courseCode, setCourseCode] = useState("");
  const [day, setDay] = useState<DayOfWeek>(1);
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [venue, setVenue] = useState("");
  const [note, setNote] = useState("");

  // Load the course catalog for autocomplete
  useEffect(() => {
    if (!isOpen || courses.length > 0) return;
    (async () => {
      const { data } = await supabase
        .from("courses")
        .select("code, title")
        .order("code");
      setCourses((data ?? []) as CourseOption[]);
    })();
  }, [isOpen, courses.length, supabase]);

  // If the typed code matches the catalog, we can autofill the title
  const matchedCourse = useMemo(() => {
    const normalized = courseCode.replace(/\s+/g, "").toUpperCase();
    return courses.find((c) => c.code === normalized) ?? null;
  }, [courseCode, courses]);

  // If the typed venue matches a mapped location, we can link to the map
  const matchedLocation = useMemo(() => {
    const q = venue.trim().toLowerCase();
    if (!q) return null;
    return (
      LOCATIONS.find(
        (l) =>
          l.name.toLowerCase() === q ||
          l.aliases?.some((a) => a.toLowerCase() === q),
      ) ?? null
    );
  }, [venue]);

  const resetForm = () => {
    setCourseCode("");
    setDay(1);
    setStartTime("08:00");
    setEndTime("10:00");
    setVenue("");
    setNote("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!courseCode.trim()) {
      setError("Which course is this?");
      return;
    }
    if (endTime <= startTime) {
      setError("End time has to be after the start time.");
      return;
    }

    setIsSubmitting(true);
    const ok = await onAdd({
      course_code: courseCode,
      course_title: matchedCourse?.title ?? null,
      day_of_week: day,
      // Postgres `time` wants seconds
      start_time: `${startTime}:00`,
      end_time: `${endTime}:00`,
      venue_text: venue.trim() || null,
      location_id: matchedLocation?.id ?? null,
      note: note.trim() || null,
    });
    setIsSubmitting(false);

    if (ok) {
      resetForm();
      setIsOpen(false);
    } else {
      setError("Couldn't save that. Try again?");
    }
  };

  // ---------- Collapsed ----------
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-dashed border-border-default bg-bg-elevated/30 text-sm font-medium text-text-secondary transition-colors hover:border-accent/40 hover:bg-bg-elevated hover:text-text-primary sm:w-auto sm:px-5"
      >
        <Plus className="h-4 w-4" />
        Add a class
      </button>
    );
  }

  // ---------- Open ----------
  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-xl border border-border-default bg-bg-elevated/40 p-4 backdrop-blur-sm"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, color-mix(in srgb, var(--accent) 80%, transparent), transparent)",
        }}
      />

      <div className="flex items-center justify-between">
        <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
          New class
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsOpen(false);
          }}
          className="grid h-7 w-7 place-items-center rounded-md text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
          aria-label="Cancel"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {/* Course */}
        <Field label="Course code">
          <input
            type="text"
            list="timetable-course-options"
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            placeholder="e.g. PHY104"
            disabled={isSubmitting}
            autoFocus
            className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
          />
          {matchedCourse && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-accent">
              <Check className="h-3 w-3" />
              {matchedCourse.title}
            </p>
          )}
        </Field>

        {/* Day */}
        <Field label="Day">
          <div className="flex gap-1">
            {WEEKDAYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                disabled={isSubmitting}
                className={`
                  flex-1 rounded-md border px-2 py-2 text-xs font-medium transition-colors disabled:opacity-60
                  ${
                    day === d
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border-default bg-bg-base text-text-secondary hover:bg-bg-hover"
                  }
                `}
              >
                {DAY_SHORT[d]}
              </button>
            ))}
          </div>
        </Field>

        {/* Times */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm tabular text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
            />
          </Field>
          <Field label="Ends">
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm tabular text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
            />
          </Field>
        </div>

        {/* Venue */}
        <Field label="Venue (optional)">
          <input
            type="text"
            list="timetable-venue-options"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="e.g. LT3, or pick a mapped building"
            disabled={isSubmitting}
            className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
          />
          {matchedLocation && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-accent">
              <MapPin className="h-3 w-3" />
              Linked to the map
            </p>
          )}
        </Field>

        {/* Note */}
        <Field label="Note (optional)">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. bring lab coat"
            disabled={isSubmitting}
            className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:opacity-60"
          />
        </Field>

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add to timetable
            </>
          )}
        </button>
      </div>

      {/* Autocomplete sources */}
      <datalist id="timetable-course-options">
        {courses.map((c) => (
          <option key={c.code} value={c.code}>
            {c.title}
          </option>
        ))}
      </datalist>
      <datalist id="timetable-venue-options">
        {LOCATIONS.map((l) => (
          <option key={l.id} value={l.name} />
        ))}
      </datalist>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}
