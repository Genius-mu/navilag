"use client";

/**
 * NaviLag — ScrollStack
 *
 * Feature cards that pin and pile on top of each other as you scroll.
 * Each covered card tips back in 3D, shrinks and dims — so the stack
 * reads as physical depth, not just overlapping boxes.
 */

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";

type Card = {
  kicker: string;
  title: string;
  line: string;
  color: string;
  href: string;
  cta: string;
  visual: React.ReactNode;
};

const CARDS: Card[] = [
  {
    kicker: "01 · Search",
    title: "Type “jaja”. Done.",
    line: "Nicknames, typos, course codes — it gets you.",
    color: "#3b9eff",
    href: "/map",
    cta: "Try it",
    visual: <SearchVisual />,
  },
  {
    kicker: "02 · 3D map",
    title: "Tilt the whole campus.",
    line: "Two fingers. Buildings rise. Landmarks click.",
    color: "#a78bfa",
    href: "/map",
    cta: "Open 3D map",
    visual: <TiltVisual />,
  },
  {
    kicker: "03 · Walk",
    title: "Real footpaths. Real minutes.",
    line: "Routes follow campus walkways, not car roads.",
    color: "#22d3ee",
    href: "/map",
    cta: "Get directions",
    visual: <WalkVisual />,
  },
  {
    kicker: "04 · Explore",
    title: "Check in. Level up.",
    line: "Discover places, keep your streak, collect badges.",
    color: "#fbbf24",
    href: "/freshers",
    cta: "Start exploring",
    visual: <BadgeVisual />,
  },
  {
    kicker: "05 · Study",
    title: "Past questions + timetable.",
    line: "Your next class, and how to get there.",
    color: "#34d399",
    href: "/pyq",
    cta: "Browse papers",
    visual: <StudyVisual />,
  },
];

export default function ScrollStack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <div ref={ref} className="relative mx-auto max-w-5xl px-5 md:px-10">
      {CARDS.map((card, i) => (
        <StackCard key={card.kicker} card={card} i={i} n={CARDS.length} progress={scrollYProgress} />
      ))}
    </div>
  );
}

function StackCard({
  card,
  i,
  n,
  progress,
}: {
  card: Card;
  i: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const start = i / n;
  const target = 1 - (n - 1 - i) * 0.045;
  const scale = useTransform(progress, [start, 1], [1, target]);
  const rotateX = useTransform(progress, [start, Math.min(1, start + 1 / n)], [0, i === n - 1 ? 0 : 7]);
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / n)], [0, i === n - 1 ? 0 : 0.45]);

  return (
    <div className="sticky h-[78vh] min-h-[460px]" style={{ top: `calc(84px + ${i * 16}px)` }}>
      <motion.article
        style={
          reduce
            ? undefined
            : { scale, rotateX, transformPerspective: 1200, transformOrigin: "50% 0%" }
        }
        className="relative grid h-[min(440px,70vh)] grid-cols-1 overflow-hidden rounded-3xl border border-border-default bg-bg-elevated shadow-2xl md:grid-cols-2"
      >
        {/* Tint */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(90% 80% at 100% 0%, color-mix(in srgb, ${card.color} 22%, transparent), transparent 60%)`,
          }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 p-7 md:p-10">
          <div>
            <span className="font-display text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: card.color }}>
              {card.kicker}
            </span>
            <h3 className="mt-4 font-display text-3xl font-semibold leading-[1.05] tracking-tight text-text-primary md:text-5xl">
              {card.title}
            </h3>
            <p className="mt-3 max-w-sm text-sm text-text-secondary md:text-base">{card.line}</p>
          </div>
          <Link
            href={card.href}
            className="group inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-bg-base transition-transform hover:scale-[1.03]"
            style={{ background: card.color }}
          >
            {card.cta}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="relative z-10 hidden items-center justify-center p-8 md:flex">{card.visual}</div>

        {/* Mobile visual peeks from the bottom-right */}
        <div className="pointer-events-none absolute -bottom-6 -right-6 z-0 scale-75 opacity-60 md:hidden">
          {card.visual}
        </div>

        {/* Dims as the next card slides over */}
        {!reduce && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black" style={{ opacity: dim }} />
        )}
      </motion.article>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Visuals — tiny, mostly CSS, no images
// ---------------------------------------------------------------------------

export function SearchVisual() {
  return (
    <div className="w-[300px] rounded-2xl border border-border-default bg-bg-base/80 p-3 shadow-xl backdrop-blur">
      <div className="flex items-center gap-2 rounded-xl border border-accent/50 bg-bg-elevated px-3 py-2.5">
        <Search className="h-4 w-4 text-accent" />
        <span className="stack-typing font-medium text-text-primary">jaja</span>
      </div>
      {[
        ["Jaja Hall", "Hostel", "#fbbf24"],
        ["Mariere Hall", "Hostel · nearby", "#fbbf24"],
        ["Main Cafeteria", "Food · nearby", "#fb7185"],
      ].map(([name, meta, c], i) => (
        <div
          key={name}
          className="stack-row mt-2 flex items-center gap-3 rounded-lg px-2 py-2"
          style={{ animationDelay: `${0.9 + i * 0.15}s` }}
        >
          <span className="h-7 w-7 rounded-lg" style={{ background: `color-mix(in srgb, ${c} 25%, transparent)`, border: `1px solid ${c}` }} />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-medium text-text-primary">{name}</span>
            <span className="text-[11px] text-text-muted">{meta}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function TiltVisual() {
  return (
    <div className="stack-tilt" aria-hidden>
      <div className="stack-tilt__plate">
        {[
          [30, 30, 50, 60, "#a78bfa"],
          [100, 50, 40, 30, "#3b9eff"],
          [40, 110, 30, 40, "#22d3ee"],
          [110, 110, 40, 50, "#fbbf24"],
        ].map(([x, y, s, h, c], i) => (
          <div
            key={i}
            className="hero3d__bldg"
            style={{ left: x, top: y, width: s, height: s, "--h": `${h}px`, "--c": c } as React.CSSProperties}
          >
            <div className="hero3d__face hero3d__face--top" />
            <div className="hero3d__face hero3d__face--south" />
            <div className="hero3d__face hero3d__face--north" />
            <div className="hero3d__face hero3d__face--east" />
            <div className="hero3d__face hero3d__face--west" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WalkVisual() {
  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 260 160" className="w-[280px]" aria-hidden>
        <path d="M 20 140 C 60 140, 70 90, 120 90 S 180 40, 240 30" fill="none" stroke="#1f2a3a" strokeWidth="14" strokeLinecap="round" />
        <path d="M 20 140 C 60 140, 70 90, 120 90 S 180 40, 240 30" fill="none" stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" className="stack-walk" />
        <circle cx="20" cy="140" r="8" fill="#22d3ee" />
        <circle cx="240" cy="30" r="10" fill="#3b9eff" stroke="#0a0a0c" strokeWidth="3" />
      </svg>
      <div className="mt-2 flex items-baseline gap-3 font-display">
        <span className="text-5xl font-semibold text-text-primary tabular">7</span>
        <span className="text-lg text-text-secondary">min</span>
        <span className="text-text-muted">·</span>
        <span className="text-lg text-text-secondary tabular">540 m</span>
      </div>
    </div>
  );
}

export function BadgeVisual() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {["👣", "🎓", "🛏️", "🍛", "📚", "🔥"].map((e, i) => (
        <div
          key={e}
          className="stack-badge grid h-20 w-20 place-items-center rounded-2xl border border-warning/30 bg-bg-base/70 text-3xl"
          style={{ animationDelay: `${i * 0.12}s` }}
        >
          {e}
        </div>
      ))}
    </div>
  );
}

function StudyVisual() {
  return (
    <div className="flex w-[290px] flex-col gap-2.5">
      <div className="rounded-xl border border-success/40 bg-bg-base/70 p-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-success">Next class · 10:00</div>
        <div className="mt-1 font-display text-lg font-semibold text-text-primary">PHY 101 · Sci LT1</div>
        <div className="text-xs text-text-muted">6 min walk</div>
      </div>
      {["MTH 101 — 2023", "CHM 101 — 2022"].map((t) => (
        <div key={t} className="flex items-center justify-between rounded-lg border border-border-default bg-bg-base/60 px-3 py-2.5 text-sm text-text-secondary">
          {t}
          <ArrowUpRight className="h-4 w-4 text-text-muted" />
        </div>
      ))}
    </div>
  );
}
