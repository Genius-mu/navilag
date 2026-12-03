/**
 * NaviLag — Past papers · Faculty course grid
 *
 * Server component. Resolves the faculty slug against the `faculties`
 * table, then loads its courses through the course_faculties join — so
 * a course offered by several faculties shows under each of them.
 *
 * Any faculty that exists in the DB works here; there's no hardcoded
 * list anymore. A faculty with no courses yet shows an empty state
 * rather than 404, since the faculty itself is real.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FileText, ChevronLeft, Sparkles } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";

type Params = { faculty: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { faculty } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("faculties")
    .select("long_name")
    .eq("slug", faculty)
    .maybeSingle();

  if (!data) return { title: "Not found · NaviLag" };
  return {
    title: `${data.long_name} past papers · NaviLag`,
    description: `Past papers for every 100L course in the ${data.long_name}, curated for UNILAG students.`,
  };
}

export default async function FacultyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { faculty } = await params;
  const supabase = await createClient();

  // Resolve the faculty
  const { data: facultyRow } = await supabase
    .from("faculties")
    .select("slug, name, long_name")
    .eq("slug", faculty)
    .maybeSingle();

  if (!facultyRow) notFound();

  // Courses offered by this faculty, via the join table
  const { data: pairings } = await supabase
    .from("course_faculties")
    .select("course_code, courses ( code, title, is_general_studies )")
    .eq("faculty_slug", faculty);

  // Flatten + de-dupe into a course list
  const courseMap = new Map<
    string,
    { code: string; title: string; is_general_studies: boolean }
  >();
  for (const p of pairings ?? []) {
    const c = p.courses as unknown as {
      code: string;
      title: string;
      is_general_studies: boolean;
    } | null;
    if (c) courseMap.set(c.code, c);
  }
  const courses = Array.from(courseMap.values()).sort((a, b) => {
    // GST first, then alphabetical
    if (a.is_general_studies !== b.is_general_studies) {
      return a.is_general_studies ? -1 : 1;
    }
    return a.code.localeCompare(b.code);
  });

  const codes = courses.map((c) => c.code);

  // Verified paper counts for those courses
  const { data: papers } = await supabase
    .from("past_questions")
    .select("course_code")
    .in("course_code", codes.length > 0 ? codes : ["__none__"])
    .eq("verified", true);

  const countsByCode = new Map<string, number>();
  for (const p of papers ?? []) {
    countsByCode.set(p.course_code, (countsByCode.get(p.course_code) ?? 0) + 1);
  }

  // Lecture-note counts (empty if the notes table isn't set up yet)
  const { data: noteRows } = await supabase
    .from("course_notes")
    .select("course_code")
    .in("course_code", codes.length > 0 ? codes : ["__none__"]);
  const notesByCode = new Map<string, number>();
  for (const n of noteRows ?? []) {
    notesByCode.set(n.course_code, (notesByCode.get(n.course_code) ?? 0) + 1);
  }

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      <div className="mx-auto max-w-4xl px-6 pb-16 pt-6 md:px-10">
        <Link
          href="/pyq"
          className="inline-flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-text-secondary"
        >
          <ChevronLeft className="h-3 w-3" />
          All faculties
        </Link>

        <div className="mt-4 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Past papers
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-4xl">
          {facultyRow.long_name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">
          {courses.length === 0
            ? "No courses added for this faculty yet. Check back soon."
            : `${courses.length} course${courses.length === 1 ? "" : "s"} · tap one to see its papers.`}
        </p>

        {courses.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-text-muted" />
            <p className="mt-3 font-display text-sm font-medium text-text-secondary">
              This faculty is coming soon.
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Courses are being added. GST papers apply here in the meantime.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <CourseCard
                key={course.code}
                code={course.code}
                title={course.title}
                isGeneralStudies={course.is_general_studies}
                paperCount={countsByCode.get(course.code) ?? 0}
                noteCount={notesByCode.get(course.code) ?? 0}
              />
            ))}
          </div>
        )}

        {courses.some((c) => c.is_general_studies) && (
          <div className="mt-10 flex items-start gap-2 rounded-md border border-border-subtle bg-bg-elevated/40 px-3 py-2 text-xs text-text-muted">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
            <span>
              GST courses are taken by every 100L student, so they appear across
              all faculties.
            </span>
          </div>
        )}
      </div>
    </main>
  );
}

function CourseCard({
  code,
  title,
  isGeneralStudies,
  paperCount,
  noteCount,
}: {
  code: string;
  title: string;
  isGeneralStudies: boolean;
  paperCount: number;
  noteCount: number;
}) {
  const isEmpty = paperCount === 0 && noteCount === 0;
  const slug = code.toLowerCase();

  return (
    <Link
      href={`/pyq/course/${slug}`}
      className={`
        group relative flex items-start gap-3 rounded-lg border p-4 transition-colors
        ${
          isEmpty
            ? "border-border-subtle bg-bg-elevated/20 hover:border-border-default hover:bg-bg-elevated/40"
            : "border-border-default bg-bg-elevated/50 hover:border-accent/40 hover:bg-bg-elevated"
        }
      `}
    >
      <div
        className={`
          grid h-9 w-9 shrink-0 place-items-center rounded-md border
          ${
            isEmpty
              ? "border-border-subtle bg-bg-elevated text-text-muted"
              : "border-accent/40 bg-accent/10 text-accent"
          }
        `}
      >
        <FileText className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-medium tabular text-text-primary">
            {code}
          </span>
          {isGeneralStudies && (
            <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[10px] tabular text-text-muted">
              GST
            </span>
          )}
        </div>
        <div className="mt-1 text-xs leading-relaxed text-text-secondary">
          {title}
        </div>
        <div
          className={`mt-2 text-[11px] tabular ${
            isEmpty ? "text-text-muted" : "text-accent"
          }`}
        >
          {isEmpty
            ? "No papers yet"
            : [
                paperCount > 0 && `${paperCount} paper${paperCount === 1 ? "" : "s"}`,
                noteCount > 0 && `${noteCount} note${noteCount === 1 ? "" : "s"}`,
              ]
                .filter(Boolean)
                .join(" · ")}
        </div>
      </div>

      <ArrowRight className="h-3 w-3 shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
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
