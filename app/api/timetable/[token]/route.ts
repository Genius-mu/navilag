/**
 * NaviLag — Timetable ICS feed
 *
 * Serves one user's classes as a subscribable iCalendar feed. Calendar
 * apps poll this URL directly with no auth, so the token in the path is
 * the credential — hence the SECURITY DEFINER lookup rather than RLS.
 *
 * Each class becomes a weekly recurring VEVENT anchored to the week the
 * student added it, with a 30-minute VALARM. That alarm is the whole
 * point: the phone's own calendar fires the reminder, so we never build
 * push infrastructure.
 */

import { createClient } from "@supabase/supabase-js";

// Never cache — the student may have just added a class
export const dynamic = "force-dynamic";

const TZID = "Africa/Lagos"; // UTC+1, no DST
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type FeedRow = {
  id: string;
  course_code: string;
  course_title: string | null;
  day_of_week: number;
  start_time: string;
  end_time: string;
  venue_text: string | null;
  note: string | null;
  created_at: string;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  // Reject anything that isn't a UUID before it reaches the database
  if (!UUID_RE.test(token)) {
    return new Response("Not found", { status: 404 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const { data, error } = await supabase.rpc("get_timetable_feed", {
    feed_token: token,
  });

  if (error) {
    return new Response("Unable to build feed", { status: 500 });
  }

  // An unknown token and an empty timetable are indistinguishable here,
  // and that's fine — both return a valid empty calendar rather than
  // leaking whether the token exists.
  const rows = (data ?? []) as FeedRow[];
  const ics = buildCalendar(rows);

  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="navilag-timetable.ics"',
      "Cache-Control": "no-cache, must-revalidate",
    },
  });
}

// ---------------------------------------------------------------------------
// iCalendar construction
// ---------------------------------------------------------------------------

function buildCalendar(rows: FeedRow[]): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NaviLag//Timetable//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:NaviLag Timetable",
    "X-WR-TIMEZONE:" + TZID,
    // Hints to the client about how often to re-poll. Google largely
    // ignores these; Apple and Outlook respect them.
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
    // Timezone definition — Lagos has no DST, so one STANDARD block.
    "BEGIN:VTIMEZONE",
    "TZID:" + TZID,
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0100",
    "TZNAME:WAT",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];

  const stamp = toIcsUtc(new Date());

  for (const row of rows) {
    lines.push(...buildEvent(row, stamp));
  }

  lines.push("END:VCALENDAR");

  return lines.map(foldLine).join("\r\n") + "\r\n";
}

function buildEvent(row: FeedRow, stamp: string): string[] {
  const date = anchorDate(row.created_at, row.day_of_week);
  const dtStart = `${date}T${toIcsTime(row.start_time)}`;
  const dtEnd = `${date}T${toIcsTime(row.end_time)}`;

  const summary = row.course_title
    ? `${row.course_code} — ${row.course_title}`
    : row.course_code;

  const descriptionParts: string[] = [];
  if (row.note) descriptionParts.push(row.note);
  descriptionParts.push("Added via NaviLag");

  const out: string[] = [
    "BEGIN:VEVENT",
    `UID:${row.id}@navilag`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${TZID}:${dtStart}`,
    `DTEND;TZID=${TZID}:${dtEnd}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[row.day_of_week]}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(descriptionParts.join("\n"))}`,
  ];

  if (row.venue_text) {
    out.push(`LOCATION:${escapeText(row.venue_text)}`);
  }

  // The reminder. 30 minutes is roughly a cross-campus walk at UNILAG.
  out.push(
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(summary + " starts in 30 minutes")}`,
    "END:VALARM",
    "END:VEVENT",
  );

  return out;
}

/** ISO day (1=Mon) → iCalendar BYDAY code. */
const ICS_DAYS: Record<number, string> = {
  1: "MO",
  2: "TU",
  3: "WE",
  4: "TH",
  5: "FR",
  6: "SA",
  7: "SU",
};

/**
 * The first occurrence of a weekly class: the matching weekday in the
 * week the student added it. Anchoring per-entry keeps DTSTART stable
 * across regenerations, which matters because moving DTSTART on a
 * recurring event confuses calendar clients.
 */
function anchorDate(createdAt: string, dayOfWeek: number): string {
  const created = new Date(createdAt);
  const isoDay = created.getUTCDay() === 0 ? 7 : created.getUTCDay();

  const target = new Date(created);
  target.setUTCDate(created.getUTCDate() - (isoDay - 1) + (dayOfWeek - 1));

  const y = target.getUTCFullYear();
  const m = String(target.getUTCMonth() + 1).padStart(2, "0");
  const d = String(target.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/** Postgres "14:30:00" → iCalendar "143000". */
function toIcsTime(pgTime: string): string {
  const [h = "00", m = "00", s = "00"] = pgTime.split(":");
  return `${h.padStart(2, "0")}${m.padStart(2, "0")}${s
    .slice(0, 2)
    .padStart(2, "0")}`;
}

/** JS Date → iCalendar UTC stamp "20260723T101500Z". */
function toIcsUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** RFC 5545 requires escaping these in text values. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * RFC 5545 caps lines at 75 octets; longer ones continue on the next
 * line prefixed with a single space. Strict clients reject unfolded output.
 */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length > 74) {
    chunks.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest.length) chunks.push(" " + rest);
  return chunks.join("\r\n");
}
