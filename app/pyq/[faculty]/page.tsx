/**
 * NaviLag — Past papers · Faculty course grid
 *
 * Server component. Takes a faculty slug from the URL, resolves it to the
 * DB faculty name, and shows all courses in that faculty as cards.
 *
 * Empty courses are shown alongside populated ones — an honest state that
 * invites future contributions. GST courses appear first (they matter to
 * every student).
 *
 * Public browsing: no auth required here. Sign-in gating only kicks in
 * when a user tries to preview a specific paper.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FileText, ChevronLeft, Sparkles } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";

// Faculties we currently serve. Slugs are what appear in the URL;
// dbName is what's stored in `courses.faculty` (matches the map data).
const KNOWN_FACULTIES: Record<
  string,
  { dbName: string; displayName: string; longName: string }
> = {
  science: {
    dbName: "Science",
    displayName: "Science",
    longName: "Faculty of Science",
  },
  // Add more here as faculties come online.
};

type Params = { faculty: string };

// -------------------------------------------------------------------------
// Metadata
// -------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { faculty } = await params;
  const info = KNOWN_FACULTIES[faculty];
  if (!info) return { title: "Not found · NaviLag" };

  return {
    title: `${info.longName} past papers · NaviLag`,
    description: `Every 100L course in the ${info.longName}, past papers curated for UNILAG students.`,
  };
}

// -------------------------------------------------------------------------
// Page
// -------------------------------------------------------------------------

export default async function FacultyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { faculty } = await params;
  const info = KNOWN_FACULTIES[faculty];
  if (!info) notFound();

  const supabase = await createClient();

  // Load courses in this faculty
  const { data: courses } = await supabase
    .from("courses")
    .select("code, title, is_general_studies")
    .eq("faculty", info.dbName)
    .order("is_general_studies", { ascending: false })
    .order("code", { ascending: true });

  const codes = courses?.map((c) => c.code) ?? [];

  // Load paper counts per course, in one query
  //   past_questions filtered to verified + this faculty's courses,
  //   then aggregated client-side (small dataset).
  const { data: papers } = await supabase
    .from("past_questions")
    .select("course_code")
    .in("course_code", codes.length > 0 ? codes : ["__none__"])
    .eq("verified", true);

  // Group into a map: course_code -> count
  const countsByCode = new Map<string, number>();
  for (const p of papers ?? []) {
    countsByCode.set(p.course_code, (countsByCode.get(p.course_code) ?? 0) + 1);
  }

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      <div className="mx-auto max-w-4xl px-6 pb-16 pt-6 md:px-10">
        {/* Back link */}
        <Link
          href="/pyq"
          className="inline-flex items-center gap-1 text-xs text-text-muted transition-colors hover:text-text-secondary"
        >
          <ChevronLeft className="h-3 w-3" />
          All faculties
        </Link>

        {/* Header */}
        <div className="mt-4 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Past papers
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-4xl">
          {info.longName}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary md:text-base">
          {courses?.length ?? 0} courses · 100L, both semesters. Tap a course to
          see its papers.
        </p>

        {/* Course grid */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {courses?.map((course) => (
            <CourseCard
              key={course.code}
              code={course.code}
              title={course.title}
              isGeneralStudies={course.is_general_studies}
              paperCount={countsByCode.get(course.code) ?? 0}
            />
          ))}
        </div>

        {/* GST explainer */}
        {courses?.some((c) => c.is_general_studies) && (
          <div className="mt-10 flex items-start gap-2 rounded-md border border-border-subtle bg-bg-elevated/40 px-3 py-2 text-xs text-text-muted">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
            <span>
              GST courses are taken by every 100L student. They appear at the
              top for that reason.
            </span>
          </div>
        )}
      </div>
    </main>
  );
}

// -------------------------------------------------------------------------
// Subcomponents
// -------------------------------------------------------------------------

function CourseCard({
  code,
  title,
  isGeneralStudies,
  paperCount,
}: {
  code: string;
  title: string;
  isGeneralStudies: boolean;
  paperCount: number;
}) {
  const isEmpty = paperCount === 0;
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
            : `${paperCount} paper${paperCount === 1 ? "" : "s"}`}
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
