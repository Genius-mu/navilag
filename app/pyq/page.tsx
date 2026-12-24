/**
 * NaviLag — Past Papers landing
 *
 * Server component. Which faculties are "live" is derived from the DB:
 * a faculty with at least one course through the join table is active
 * and links through; the rest show "coming soon". No hardcoded list.
 *
 * Motion: hero elements hand-staggered on load; faculty grid and recent
 * uploads cascade in on scroll. All reveal wrappers are client
 * components rendered inside this server component — no downside.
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
import SiteFooter from "@/components/layout/SiteFooter";
import PaperStack3D from "@/components/pyq/PaperStack3D";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Past papers · NaviLag",
  description:
    "Free UNILAG past papers, curated by students. Browse by faculty.",
};

const FACULTY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  science: Building2,
  arts: Palette,
  engineering: Wrench,
  law: Scale,
  "social-sciences": Users,
  education: GraduationCap,
  management: Briefcase,
  environmental: Trees,
};

export default async function PyqLandingPage() {
  const supabase = await createClient();

  const [
    { count: paperCount },
    { data: recent },
    { data: faculties },
    { data: pairings },
    { data: codeRows },
  ] = await Promise.all([
    supabase
      .from("past_questions")
      .select("*", { count: "exact", head: true })
      .eq("verified", true),
    supabase
      .from("past_questions")
      .select(
        "id, course_code, session, semester, title, created_at, view_count",
      )
      .eq("verified", true)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("faculties")
      .select("slug, name, long_name, sort_order")
      .order("sort_order"),
    supabase.from("course_faculties").select("faculty_slug"),
    supabase.from("past_questions").select("course_code").eq("verified", true),
  ]);

  // Most-stocked courses, for the hero's quick links.
  const perCourse = new Map<string, number>();
  for (const r of codeRows ?? []) perCourse.set(r.course_code, (perCourse.get(r.course_code) ?? 0) + 1);
  const topCourses = [...perCourse.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c);
  const courseCount = perCourse.size;
  const liveSlugs = new Set((pairings ?? []).map((p) => p.faculty_slug));

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      {/* HERO */}
      <section className="relative z-10 px-5 pt-6 pb-12 md:px-10 md:pt-12 md:pb-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="hero-in inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/70 px-3 py-1 text-xs font-medium text-text-secondary">
              <FileText className="h-3 w-3 text-accent" />
              Past questions · Free
            </div>

            <h1 className="hero-in mt-5 font-display text-[2.7rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl lg:text-[4.1rem]">
              Past questions,
              <br />
              <span className="text-accent">before your test.</span>
            </h1>

            <ul className="hero-in mt-7 grid max-w-md gap-2.5 text-[15px] text-text-secondary">
              <li className="flex items-center gap-2.5"><HeroTick /> Tests, exams and test compilations</li>
              <li className="flex items-center gap-2.5"><HeroTick /> Sorted by course and session</li>
              <li className="flex items-center gap-2.5"><HeroTick /> Lecture notes from course reps</li>
            </ul>

            <div className="hero-in mt-8 flex flex-wrap items-center gap-3">
              <a href="#faculties" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-[15px]">
                Find your course
                <ArrowRight className="h-4 w-4" />
              </a>
              <span className="text-xs text-text-muted">No sign-up to browse</span>
            </div>

            {topCourses.length > 0 && (
              <div className="hero-in mt-7 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs text-text-muted">Popular:</span>
                {topCourses.map((c) => (
                  <Link
                    key={c}
                    href={`/pyq/course/${c.toLowerCase()}`}
                    className="btn-3d-dark rounded-lg px-3 py-1.5 font-mono text-xs"
                  >
                    {c.replace(/^([A-Z]+)(\d+)$/, "$1 $2")}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <PaperStack3D papers={paperCount ?? 0} courses={courseCount} />
          </div>
        </div>
      </section>

      {/* FACULTY GRID */}
      <section id="faculties" className="relative z-10 scroll-mt-20 border-t border-border-subtle px-6 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <SectionLabel>Pick your faculty</SectionLabel>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
              Choose where you study.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
              Faculties fill in as we add their courses. GST papers apply across
              all of them.
            </p>
          </Reveal>

          <Stagger className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {(faculties ?? []).map((f) => (
              <StaggerItem key={f.slug}>
                <FacultyCard
                  slug={f.slug}
                  name={f.name}
                  active={liveSlugs.has(f.slug)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* RECENT */}
      {recent && recent.length > 0 && (
        <section className="relative z-10 border-t border-border-subtle px-6 py-14 md:px-10 md:py-20">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <SectionLabel>Fresh uploads</SectionLabel>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                What was added recently.
              </h2>
            </Reveal>

            <Stagger className="mt-8 flex flex-col gap-2">
              {recent.map((paper) => (
                <StaggerItem key={paper.id}>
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
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="relative z-10 border-t border-border-subtle px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <Search className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-6 font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              Ready to look one up?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-text-secondary md:text-base">
              Free to preview. Pick your faculty to get started.
            </p>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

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


function FacultyCard({
  slug,
  name,
  active,
}: {
  slug: string;
  name: string;
  active: boolean;
}) {
  const Icon = FACULTY_ICONS[slug] ?? Building2;

  if (!active) {
    return (
      <div className="relative flex cursor-not-allowed flex-col items-start gap-3 rounded-lg border border-border-subtle bg-bg-elevated/20 p-4 opacity-60">
        <div className="grid h-9 w-9 place-items-center rounded-md border border-border-subtle bg-bg-elevated text-text-muted">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-medium text-text-secondary">{name}</div>
          <div className="mt-0.5 text-[11px] text-text-muted">Coming soon</div>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/pyq/${slug}`}
      className="group relative flex flex-col items-start gap-3 rounded-lg border border-border-default bg-bg-elevated/50 p-4 transition-colors hover:border-accent/40 hover:bg-bg-elevated"
    >
      <div className="grid h-9 w-9 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-sm font-medium text-text-primary">{name}</div>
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

function HeroTick() {
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent/15 text-accent">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
    </span>
  );
}
