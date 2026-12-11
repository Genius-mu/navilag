/**
 * NaviLag — live past-paper stats for marketing surfaces (home page).
 *
 * Reads the public, verified past_questions rows through Supabase's REST
 * endpoint (RLS allows anonymous reads of verified papers) and caches the
 * result for an hour, so the home page stays static and fast but its
 * numbers keep up with new uploads.
 *
 * Returns null if Supabase can't be reached; callers show a fallback.
 */

export type PaperStats = { papers: number; courses: string[] };

export async function getPaperStats(): Promise<PaperStats | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/past_questions?select=course_code&verified=is.true`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as { course_code: string }[];
    const courses = [...new Set(rows.map((r) => r.course_code))].sort();
    return { papers: rows.length, courses };
  } catch {
    return null;
  }
}
