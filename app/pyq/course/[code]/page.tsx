/**
 * NaviLag — Past papers · Course detail
 *
 * Server component that fetches the course + verified papers.
 * Delegates paper listing (with modal state) to a client child.
 *
 * URL param `code` is expected in lowercase (e.g. "phy104"). We upper-case
 * it before querying since the DB stores codes as "PHY104".
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, FileText } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import CoursePaperList, {
  type CoursePaper,
} from "@/components/pyq/CoursePaperList";
import CourseNotesList, { type CourseNote } from "@/components/pyq/CourseNotesList";

type Params = { code: string };

// -------------------------------------------------------------------------
// Metadata
// -------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { code } = await params;
  const upper = code.toUpperCase();
  return {
    title: `${upper} past papers · NaviLag`,
    description: `Past papers for ${upper} — free preview for UNILAG students.`,
  };
}

// -------------------------------------------------------------------------
// Page
// -------------------------------------------------------------------------

export default async function CoursePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  const supabase = await createClient();

  // Look up the course
  const { data: course } = await supabase
    .from("courses")
    .select("code, title, faculty, is_general_studies")
    .eq("code", upperCode)
    .maybeSingle();

  if (!course) notFound();
  // Which faculty to link back to. A course can belong to several; pick
  // the first by sort order for the back link. Falls back to /pyq.
  const { data: firstPairing } = await supabase
    .from("course_faculties")
    .select("faculty_slug, faculties ( slug, name, sort_order )")
    .eq("course_code", upperCode)
    .order("faculty_slug")
    .limit(1)
    .maybeSingle();

  const backFaculty =
    (firstPairing?.faculties as unknown as {
      slug: string;
      name: string;
    } | null) ?? null;

  // Load verified papers for this course
  const { data: papers } = await supabase
    .from("past_questions")
    .select("id, session, semester, title, file_path, view_count, created_at")
    .eq("course_code", upperCode)
    .eq("verified", true)
    .order("session", { ascending: false })
    .order("semester", { ascending: true });

  // Lecture notes. If the notes table isn't set up yet the query errors —
  // treat that as "no notes" so the papers page keeps working.
  const { data: notesData } = await supabase
    .from("course_notes")
    .select("id, title, lecturer, session, file_path, view_count")
    .eq("course_code", upperCode)
    .order("created_at", { ascending: false });
  const notes: CourseNote[] = (notesData ?? []) as CourseNote[];

  const typedPapers: CoursePaper[] = (papers ?? []).map((p) => ({
    id: p.id,
    session: p.session,
    semester: p.semester,
    title: p.title,
    file_path: p.file_path,
    view_count: p.view_count,
    created_at: p.created_at,
  }));

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-6 pb-16 pt-6 md:px-10">
        {/* Back link */}
        <Link
          href={backFaculty ? `/pyq/${backFaculty.slug}` : "/pyq"}
          className="inline-flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-text-secondary"
        >
          <ChevronLeft className="h-3 w-3" />
          {backFaculty ? `Faculty of ${backFaculty.name}` : "All faculties"}
        </Link>

        {/* Header */}
        <div className="mt-4 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            {notes.length > 0 ? "Papers & notes" : "Past papers"} · {course.code}
          </span>
        </div>

        <div className="mt-3 flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-3xl">
              {course.code}
            </h1>
            <p className="mt-1 text-sm text-text-secondary md:text-base">
              {course.title}
            </p>
          </div>
        </div>

        {notes.length > 0 && (
          <div className="mt-10">
            <CourseNotesList notes={notes} courseCode={course.code} />
          </div>
        )}

        {/* Paper list — client component handles preview modal state */}
        <div className="mt-10">
          <CoursePaperList papers={typedPapers} courseCode={course.code} />
        </div>
      </div>
    </main>
  );
}

function BackdropGrid() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "56px 56px",
        maskImage:
          "radial-gradient(ellipse 70% 35% at 50% 0%, black 30%, transparent 75%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 35% at 50% 0%, black 30%, transparent 75%)",
      }}
    />
  );
}
