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
  ]);

  const liveSlugs = new Set((pairings ?? []).map((p) => p.faculty_slug));
  const liveCount = (faculties ?? []).filter((f) =>
    liveSlugs.has(f.slug),
  ).length;

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      {/* HERO */}
      <section className="relative z-10 px-6 pt-10 pb-14 md:px-10 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/70 px-3 py-1 text-xs text-text-secondary backdrop-blur-sm">
              <FileText className="h-3 w-3 text-accent" />
              <span>Past papers · beta</span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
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
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-text-secondary md:text-lg">
              Free preview. Curated by students. Browse by faculty and find what
              you&apos;re looking for in a few taps.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-muted">
              <StatPill>
                {paperCount ?? 0} paper{paperCount === 1 ? "" : "s"} live
              </StatPill>
              <StatPill>
                {liveCount} facult{liveCount === 1 ? "y" : "ies"} active
              </StatPill>
              <StatPill>100% free · no signup to browse</StatPill>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FACULTY GRID */}
      <section className="relative z-10 border-t border-border-subtle px-6 py-14 md:px-10 md:py-20">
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

function StatPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-elevated/40 px-2.5 py-1">
      {children}
    </span>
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
