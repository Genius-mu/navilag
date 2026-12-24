/**
 * NaviLag — 404 Not Found
 *
 * Server component. Catches:
 *   - Unmatched URLs (typos, deleted routes, old shared links)
 *   - notFound() calls from admin gate, invalid faculty/course slugs, etc.
 *
 * Leans into NaviLag's navigation identity ("wandered off-map") rather
 * than shouting "ERROR." Offers three clear ways forward: Map, PYQ,
 * Freshers — the three pillars.
 */

import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  MapPin,
  FileText,
  Sparkles,
  ArrowRight,
  Home,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Off-map · NaviLag",
  description: "This page doesn't exist — or it moved.",
};

export default function NotFound() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-16 pt-16 text-center md:px-10 md:pt-24">
        {/* Big compass, subtly rotated */}
        <div
          className="relative grid h-20 w-20 place-items-center rounded-2xl border border-border-default bg-bg-elevated/50 backdrop-blur-sm"
          style={{ transform: "rotate(-6deg)" }}
        >
          <Compass className="h-10 w-10 text-accent" />
          {/* Soft accent glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-40"
            style={{
              background:
                "radial-gradient(ellipse 60% 100% at 50% 100%, color-mix(in srgb, var(--accent) 30%, transparent), transparent)",
            }}
          />
        </div>

        {/* Code */}
        <div className="mt-6 font-display text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted">
          Error · 404
        </div>

        {/* Headline */}
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-6xl">
          You&apos;ve wandered
          <br />
          <span className="relative inline-block">
            <span className="relative z-10">off-map.</span>
            <span
              aria-hidden
              className="absolute inset-x-0 -bottom-1 h-2 bg-accent md:-bottom-1.5 md:h-2.5"
            />
          </span>
        </h1>

        <p className="mt-6 max-w-lg text-sm leading-relaxed text-text-secondary md:text-base">
          This page doesn&apos;t exist — or it moved. Try one of the places
          below, or head home and start over.
        </p>

        {/* Pillar cards */}
        <div className="mt-10 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <PillarCard
            href="/map"
            icon={<MapPin className="h-4 w-4" />}
            label="Campus map"
            description="Find any building"
          />
          <PillarCard
            href="/pyq"
            icon={<FileText className="h-4 w-4" />}
            label="Past papers"
            description="Free PDFs, all courses"
          />
          <PillarCard
            href="/freshers"
            icon={<Sparkles className="h-4 w-4" />}
            label="Freshers guide"
            description="First-week essentials"
          />
        </div>

        {/* Small home link */}
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-1.5 text-xs text-text-muted transition-colors hover:text-text-secondary"
        >
          <Home className="h-3 w-3" />
          Or go back home
        </Link>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function PillarCard({
  href,
  icon,
  label,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col items-start gap-3 rounded-lg border border-border-default bg-bg-elevated/50 p-4 text-left transition-colors hover:border-accent/40 hover:bg-bg-elevated"
    >
      <div className="grid h-9 w-9 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent">
        {icon}
      </div>
      <div className="w-full">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-primary">{label}</span>
          <ArrowRight className="h-3 w-3 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="mt-0.5 text-[11px] text-text-muted">{description}</div>
      </div>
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
