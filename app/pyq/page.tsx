/**
 * NaviLag — Past Papers landing
 *
 * Server component. Fetches all data at request time so first render is
 * fully populated with real counts and recent uploads.
 *
 * Structure:
 *   - Hero — "Past papers for UNILAG"
 *   - Faculty grid — Science active, others "coming soon"
 *   - Recent additions — last 5 verified papers
 *
 * Preview auth-gating happens on the paper page (Round 4B), not here.
 * Browsing this landing and the faculty grid works signed-out too.
 */

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  FileText,
  Clock,
  Building2,
  Palette,
  Wrench,
  Scale,
  Users,
  GraduationCap,
  Briefcase,
  Trees,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Past papers · NaviLag",
  description:
    "Free UNILAG past papers, curated by students. Faculty of Science first — more coming.",
};

// Faculties: only Science is active. Others show "coming soon" and stay disabled.
const FACULTIES = [
  { name: "Science", slug: "science", icon: Building2, active: true },
  { name: "Arts", slug: "arts", icon: Palette, active: false },
  { name: "Engineering", slug: "engineering", icon: Wrench, active: false },
  { name: "Law", slug: "law", icon: Scale, active: false },
  {
    name: "Social Sciences",
    slug: "social-sciences",
    icon: Users,
    active: false,
  },
  { name: "Education", slug: "education", icon: GraduationCap, active: false },
  { name: "Management", slug: "management", icon: Briefcase, active: false },
  { name: "Environmental", slug: "environmental", icon: Trees, active: false },
];

export default async function PyqLandingPage() {
  const supabase = await createClient();

  // Total verified papers (for the hero stat)
  const { count: paperCount } = await supabase
    .from("past_questions")
    .select("*", { count: "exact", head: true })
    .eq("verified", true);

  // Recent verified uploads for the "Recent additions" strip
  const { data: recent } = await supabase
    .from("past_questions")
    .select("id, course_code, session, semester, title, created_at, view_count")
    .eq("verified", true)
    .order("created_at", { ascending: false })
    .limit(5);

  // Per-faculty course count (only Science matters for now)
  const { count: scienceCourseCount } = await supabase
    .from("courses")
    .select("*", { count: "exact", head: true })
    .eq("faculty", "Science");

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      {/* ============ HERO ============ */}
      <section className="relative z-10 px-6 pt-10 pb-14 md:px-10 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/70 px-3 py-1 text-xs text-text-secondary backdrop-blur-sm">
            <FileText className="h-3 w-3 text-accent" />
            <span>Past papers · beta</span>
          </div>

          <h1 className="mt-5 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] text-text-primary md:text-7xl">
            Past papers for
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">UNILAG.</span>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-1 h-3 bg-accent md:bottom-2 md:h-4"
              />
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-text-secondary md:text-lg">
            Free preview. Curated by students. Every 100L Science course, both
            semesters — with more faculties on the way. Find what you&apos;re
            looking for in three taps.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              href="/pyq/science"
              className="group inline-flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              Browse Faculty of Science
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border-default bg-bg-elevated/50 px-5 py-3 text-sm font-medium text-text-primary backdrop-blur-sm transition-colors hover:bg-bg-elevated"
            >
              Back to the map
            </Link>
          </div>

          {/* Stat row */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-muted">
            <StatPill>
              {paperCount ?? 0} paper{paperCount === 1 ? "" : "s"} live
            </StatPill>
            <StatPill>{scienceCourseCount ?? 0} Science courses</StatPill>
            <StatPill>Free preview · Pro download coming</StatPill>
          </div>
        </div>
      </section>

      {/* ============ FACULTY GRID ============ */}
      <section className="relative z-10 border-t border-border-subtle px-6 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-3xl">
          <SectionLabel>Pick your faculty</SectionLabel>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
            Faculty of Science, live now.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
            We&apos;re rolling out one faculty at a time — properly. More coming
            as we source content.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {FACULTIES.map((f) => (
              <FacultyCard key={f.slug} faculty={f} />
            ))}
          </div>
        </div>
      </section>

      {/* ============ RECENT ADDITIONS ============ */}
      {recent && recent.length > 0 && (
        <section className="relative z-10 border-t border-border-subtle px-6 py-14 md:px-10 md:py-20">
          <div className="mx-auto max-w-3xl">
            <SectionLabel>Fresh uploads</SectionLabel>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
              What was added recently.
            </h2>

            <ul className="mt-8 flex flex-col gap-2">
              {recent.map((paper) => (
                <li key={paper.id}>
                  <Link
                    href={`/pyq/course/${paper.course_code.toLowerCase()}`}
                    className="group flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3 transition-colors hover:border-border-default hover:bg-bg-elevated"
                  >
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-subtle bg-bg-elevated text-accent">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-display text-[10px] font-medium tabular text-text-secondary">
                          {paper.course_code}
                        </span>
                        <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[10px] tabular text-text-secondary capitalize">
                          {paper.semester}
                        </span>
                        <span className="text-[11px] text-text-muted tabular">
                          {paper.session}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-sm text-text-primary">
                        {paper.title ??
                          `${paper.course_code} · ${
                            paper.semester === "harmattan"
                              ? "Harmattan"
                              : "Rain"
                          } ${paper.session}`}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[11px] text-text-muted tabular">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(paper.created_at)}
                        </span>
                        <span>{paper.view_count} views</span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ============ FINAL CTA ============ */}
      <section className="relative z-10 border-t border-border-subtle px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Search className="mx-auto h-8 w-8 text-accent" />
          <h2 className="mt-6 font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            Ready to look one up?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-text-secondary md:text-base">
            Every UNILAG 100L Science course, both semesters. Free to preview.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/pyq/science"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <FileText className="h-4 w-4" />
              Browse Science papers
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border-subtle px-6 py-6 md:px-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between text-xs text-text-muted">
          <Link href="/" className="transition-colors hover:text-text-primary">
            NaviLag
          </Link>
          <span className="tabular">Past papers · beta</span>
        </div>
      </footer>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-1 w-1 rounded-full bg-accent" />
      <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
        {children}
      </span>
    </div>
  );
}

function StatPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-elevated/40 px-2.5 py-1">
      {children}
    </span>
  );
}

function FacultyCard({
  faculty,
}: {
  faculty: {
    name: string;
    slug: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
  };
}) {
  const Icon = faculty.icon;

  if (!faculty.active) {
    return (
      <div className="relative flex cursor-not-allowed flex-col items-start gap-3 rounded-lg border border-border-subtle bg-bg-elevated/20 p-4 opacity-60">
        <div className="grid h-9 w-9 place-items-center rounded-md border border-border-subtle bg-bg-elevated text-text-muted">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-medium text-text-secondary">
            {faculty.name}
          </div>
          <div className="mt-0.5 text-[11px] text-text-muted">Coming soon</div>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/pyq/${faculty.slug}`}
      className="group relative flex flex-col items-start gap-3 rounded-lg border border-border-default bg-bg-elevated/50 p-4 transition-colors hover:border-accent/40 hover:bg-bg-elevated"
    >
      <div className="grid h-9 w-9 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-sm font-medium text-text-primary">
          {faculty.name}
        </div>
        <div className="mt-0.5 text-[11px] text-accent">Live · browse now</div>
      </div>
      <ArrowRight className="absolute right-3 top-3 h-3 w-3 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timeAgo(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const s = Math.floor((now - then) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
