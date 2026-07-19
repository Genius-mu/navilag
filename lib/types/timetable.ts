/**
 * NaviLag — Timetable types
 *
 * Shared between the hook, the week view, and the add form.
 * Mirrors the `timetable_entries` table exactly.
 */

/** ISO day numbering: 1 = Monday … 7 = Sunday. Matches the DB check constraint. */
export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type TimetableEntry = {
  id: string;
  course_code: string;
  course_title: string | null;
  day_of_week: DayOfWeek;
  /** Postgres `time` comes back as "HH:MM:SS" */
  start_time: string;
  end_time: string;
  venue_text: string | null;
  /** Set only when the student picked a real mapped location */
  location_id: string | null;
  note: string | null;
  created_at: string;
};

/** Shape used when creating a new entry (no id/created_at yet). */
export type NewTimetableEntry = {
  course_code: string;
  course_title?: string | null;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  venue_text?: string | null;
  location_id?: string | null;
  note?: string | null;
};

export const DAY_NAMES: Record<DayOfWeek, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

export const DAY_SHORT: Record<DayOfWeek, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
};

/** Weekdays only — the default week view. Weekend classes are rare but supported. */
export const WEEKDAYS: DayOfWeek[] = [1, 2, 3, 4, 5];

/**
 * JS Date.getDay() is 0=Sun…6=Sat. Convert to our ISO 1=Mon…7=Sun.
 */
export function jsDayToIso(jsDay: number): DayOfWeek {
  return (jsDay === 0 ? 7 : jsDay) as DayOfWeek;
}

/**
 * "14:30:00" → "2:30 PM". Postgres time values always include seconds.
 */
export function formatTime(pgTime: string): string {
  const [hStr, mStr] = pgTime.split(":");
  const hour = parseInt(hStr, 10);
  const minute = mStr ?? "00";
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

/** "14:30:00" → minutes since midnight. Used for sorting and next-class math. */
export function timeToMinutes(pgTime: string): number {
  const [h, m] = pgTime.split(":").map(Number);
  return h * 60 + m;
}
