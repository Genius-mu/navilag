import Link from "next/link";
import {
  ArrowRight,
  Compass,
  CheckCircle2,
  Building2,
  BedDouble,
  BookOpen,
  Coffee,
  Landmark,
  Dumbbell,
  Stethoscope,
  MapPin,
} from "lucide-react";

import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import TiltCard from "@/components/motion/TiltCard";
import Hero3D from "@/components/home/Hero3D";
import HeroSearch, { type SearchPlace } from "@/components/home/HeroSearch";
import WhatYouGet from "@/components/home/WhatYouGet";
import CampusGallery from "@/components/home/CampusGallery";
import CampusDistanceCalculator from "@/components/home/CampusDistanceCalculator";
import ExplorerCard from "@/components/explorer/ExplorerCard";
import { CATEGORIES, CATEGORY_LIST } from "@/lib/data/categories";
import { LOCATIONS } from "@/lib/data/locations";
import { getPaperStats } from "@/lib/data/paperStats";

const ICONS = { Building2, BedDouble, BookOpen, Coffee, Landmark, Dumbbell, Stethoscope, MapPin } as const;

// Slim list for the hero search box (keeps the full dataset off the client).
const SEARCH_PLACES: SearchPlace[] = LOCATIONS.map((l) => ({
  id: l.id,
  name: l.name,
  aliases: (l.aliases ?? []).map((a) => a.toLowerCase()),
  kind: CATEGORIES[l.category]?.singular ?? "Place",
  colorVar: CATEGORIES[l.category]?.colorVar ?? "--accent",
}));

export default async function HomePage() {
  const stats = await getPaperStats();
  const counts = LOCATIONS.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <Backdrop />
      <SiteHeader />

      {/* ============ HERO ============ */}
      <section className="relative z-20 px-5 pt-6 md:px-10 md:pt-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-4 lg:grid-cols-12">
          <div className="flex flex-col items-start gap-5 lg:col-span-6">
            <span className="hero-in inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/70 px-3 py-1 text-xs font-medium text-text-secondary">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              Free for UNILAG students
            </span>

            <h1 className="hero-in font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-text-primary sm:text-6xl lg:text-[4.4rem]">
              Find any place
              <br />
              on <span className="text-accent">UNILAG.</span>
            </h1>

            <p className="hero-in max-w-md text-base text-text-secondary md:text-lg">
              Search a building, walk there with directions, and practise past questions before your tests.
            </p>

            <div className="hero-in relative z-30 w-full">
              <HeroSearch places={SEARCH_PLACES} />
            </div>

            <ul className="hero-in flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-secondary">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" /> {LOCATIONS.length}+ places
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" /> {stats ? stats.papers : "60+"} past papers
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" /> Works on any phone
              </li>
            </ul>

            <Link
              href="/freshers"
              className="hero-in inline-flex items-center gap-2 text-sm font-semibold text-text-primary underline-offset-4 hover:underline"
            >
              <Compass className="h-4 w-4 text-accent" />
              New here? Read the freshers guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <Hero3D />
          </div>
        </div>
      </section>

      <WhatYouGet places={LOCATIONS.length} stats={stats} />

      {/* ============ EXPLORER ============ */}
      <section className="relative z-10 px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 md:grid-cols-2">
          <Reveal>
            <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-warning">
              Campus Explorer
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight md:text-5xl">
              Walk campus.
              <br />
              Collect it.
            </h2>
            <p className="mt-4 max-w-sm text-text-secondary">
              Every place you reach unlocks. Keep the streak alive.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <TiltCard max={6}>
              <ExplorerCard />
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="relative z-10 px-5 pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Jump straight in</h2>
          </Reveal>
          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORY_LIST.map((c) => {
              const Icon = ICONS[c.icon as keyof typeof ICONS] ?? MapPin;
              return (
                <StaggerItem key={c.id}>
                  <TiltCard max={10}>
                    <Link
                      href={`/map?category=${c.id}`}
                      className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl border border-border-default bg-bg-elevated p-4 transition-colors hover:border-[color:var(--tile)]"
                      style={{ "--tile": `var(${c.colorVar})` } as React.CSSProperties}
                    >
                      <span
                        aria-hidden
                        className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
                        style={{ background: `var(${c.colorVar})` }}
                      />
                      <Icon className="relative h-6 w-6" style={{ color: `var(${c.colorVar})` }} />
                      <span className="relative">
                        <span className="block font-display text-lg font-semibold text-text-primary">{c.label}</span>
                        <span className="text-xs text-text-muted tabular">{counts[c.id] ?? 0} {(counts[c.id] ?? 0) === 1 ? "place" : "places"}</span>
                      </span>
                    </Link>
                  </TiltCard>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* ============ HOW FAR ============ */}
      <section className="relative z-10 border-t border-border-subtle px-5 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">How far is it?</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mt-8">
              <CampusDistanceCalculator />
            </div>
          </Reveal>
        </div>
      </section>

      <CampusGallery />

      {/* ============ FINAL CTA ============ */}
      <section className="relative z-10 px-5 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <h2 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.03em] md:text-7xl">
              Your first week,
              <br />
              <span className="text-accent">sorted.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/map"
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 text-lg font-semibold text-accent-fg shadow-[0_14px_50px_-12px_rgba(242,255,73,0.8)] transition-all hover:-translate-y-0.5 hover:bg-accent-hover"
            >
              Open NaviLag
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[900px] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(70% 60% at 60% 30%, black, transparent)",
        }}
      />
      <div className="absolute -top-40 right-[-10%] h-[600px] w-[600px] rounded-full bg-aqua/[0.07] blur-[120px]" />
      <div className="absolute -top-20 left-[-12%] h-[420px] w-[420px] rounded-full bg-accent/[0.05] blur-[120px]" />
      <div className="absolute top-40 left-[-15%] h-[400px] w-[400px] rounded-full bg-[#a78bfa]/10 blur-[120px]" />
    </div>
  );
}
