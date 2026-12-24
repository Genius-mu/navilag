/**
 * NaviLag — WhatYouGet
 *
 * The home page's "this is what you get" grid. Each card is a small,
 * honest preview of the real feature (a route on a map, actual course
 * codes with live paper counts, a timetable week, the freshers road)
 * and links straight to it. Server component: zero client JavaScript.
 */

import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Map as MapIcon, Route } from "lucide-react";
import type { PaperStats } from "@/lib/data/paperStats";

export default function WhatYouGet({ places, stats }: { places: number; stats: PaperStats | null }) {
  const papers = stats?.papers;
  const courses = stats?.courses ?? ["CHM102", "PHY102", "PHY104", "MTH102", "MTH103", "GST102"];

  return (
    <section className="relative z-10 px-5 pt-14 md:px-10 md:pt-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="nv-reveal font-display text-3xl font-semibold tracking-tight md:text-5xl">
          Everything you need for week one.
        </h2>
        <p className="nv-reveal mt-3 max-w-xl text-text-secondary">Free for every UNILAG student. No ads.</p>

        <div className="nv-stagger mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* ---- Map + directions (hero card) ---- */}
          <Link
            href="/map"
            className="nv-reveal group relative overflow-hidden rounded-3xl border border-border-default bg-bg-elevated p-6 transition-colors hover:border-accent/60 md:col-span-4 md:row-span-2 md:p-8"
          >
            <CardHead icon={<MapIcon className="h-4 w-4" />} label="Campus map" />
            <h3 className="mt-4 font-display text-2xl font-semibold md:text-3xl">
              Walking directions to any building.
            </h3>
            <p className="mt-2 max-w-md text-sm text-text-secondary">
              {places}+ halls, faculties, libraries and bukas. Starts from where you are, or from the Main Gate if
              you&apos;re off campus.
            </p>
            <MiniMap />
            <CardCta>Open the map</CardCta>
          </Link>

          {/* ---- Past papers ---- */}
          <Link
            href="/pyq"
            className="nv-reveal group relative overflow-hidden rounded-3xl border border-border-default bg-bg-elevated p-6 transition-colors hover:border-[#f2c230]/60 md:col-span-2"
          >
            <CardHead icon={<FileText className="h-4 w-4" />} label="Past questions" tone="#f2c230" />
            <p className="mt-4 font-display text-5xl font-semibold tabular">
              {papers ?? "60+"}
              <span className="ml-2 align-middle text-base font-medium text-text-muted">papers</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {courses.slice(0, 9).map((c) => (
                <span
                  key={c}
                  className="rounded-md border border-border-subtle bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-text-secondary"
                >
                  {c.replace(/^([A-Z]+)(\d+)$/, "$1 $2")}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-text-muted">Free with sign-up. Test compilations included.</p>
            <CardCta>Browse papers</CardCta>
          </Link>

          {/* ---- Timetable ---- */}
          <Link
            href="/timetable"
            className="nv-reveal group relative overflow-hidden rounded-3xl border border-border-default bg-bg-elevated p-6 transition-colors hover:border-[#34d399]/60 md:col-span-2"
          >
            <CardHead icon={<CalendarDays className="h-4 w-4" />} label="Timetable" tone="#34d399" />
            <h3 className="mt-4 font-display text-xl font-semibold">Your week, on your phone.</h3>
            <MiniWeek />
            <p className="mt-3 text-xs text-text-muted">Add classes once. Sync to your calendar.</p>
            <CardCta>Set up timetable</CardCta>
          </Link>

          {/* ---- Freshers guide ---- */}
          <Link
            href="/freshers"
            className="nv-reveal group relative flex flex-col overflow-hidden rounded-3xl border border-border-default bg-bg-elevated transition-colors hover:border-[#fb7185]/60 md:col-span-6 md:flex-row"
          >
            <div className="flex-1 p-6 md:p-8">
              <CardHead icon={<Route className="h-4 w-4" />} label="Freshers guide" tone="#fb7185" />
              <h3 className="mt-4 font-display text-2xl font-semibold">Just resumed? Start here.</h3>
              <p className="mt-2 max-w-md text-sm text-text-secondary">
                Screening steps in order, the places you&apos;ll need first, and the tips older students wish
                they&apos;d known.
              </p>
              <CardCta>Read the guide</CardCta>
            </div>
            <MiniRoad />
          </Link>
        </div>
      </div>
    </section>
  );
}

function CardHead({ icon, label, tone = "var(--color-accent, #f2ff49)" }: { icon: React.ReactNode; label: string; tone?: string }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ color: tone, background: `color-mix(in srgb, ${tone} 14%, transparent)` }}
    >
      {icon}
      {label}
    </span>
  );
}

function CardCta({ children }: { children: React.ReactNode }) {
  return (
    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </span>
  );
}

/** A small top-down map with a route drawn from "You" to a destination. */
function MiniMap() {
  return (
    <div className="relative mt-6 aspect-[16/8] overflow-hidden rounded-2xl border border-border-subtle bg-[#1d1d1a]">
      <svg viewBox="0 0 640 320" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="640" height="320" fill="#22221f" />
        <path d="M0 272 Q120 258 240 268 T480 255 T640 262 V320 H0Z" fill="#12324a" />
        <rect x="380" y="185" width="60" height="40" rx="6" fill="#26331f" />
        <rect x="20" y="115" width="110" height="30" rx="6" fill="#26331f" />
        {/* roads */}
        <g stroke="#2f2f2b" strokeWidth="14" fill="none" strokeLinecap="round">
          <path d="M-10 150 L650 135" />
          <path d="M170 -10 L210 330" />
          <path d="M430 -10 Q410 150 470 330" />
        </g>
        {/* buildings */}
        <g fill="#3a3a35">
          <rect x="60" y="40" width="80" height="60" rx="4" />
          <rect x="250" y="30" width="110" height="70" rx="4" />
          <rect x="250" y="160" width="70" height="40" rx="4" />
          <rect x="480" y="40" width="100" height="70" rx="4" />
          <rect x="70" y="170" width="70" height="40" rx="4" />
          <rect x="500" y="150" width="80" height="45" rx="4" />
        </g>
        <rect x="480" y="40" width="100" height="70" rx="4" fill="#f2ff49" opacity="0.35" />
        {/* route */}
        <path
          d="M110 250 C150 240 180 200 195 160 S260 140 330 140 S420 130 440 110 S500 90 520 75"
          stroke="#f2ff49"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          className="mini-route"
        />
        <circle cx="110" cy="250" r="9" fill="#22d3ee" stroke="#0b1210" strokeWidth="3" />
        <g transform="translate(520 75)">
          <path d="M0 -26 C-11 -26 -16 -17 -16 -11 C-16 0 0 12 0 12 C0 12 16 0 16 -11 C16 -17 11 -26 0 -26Z" fill="#f2ff49" />
          <circle cy="-12" r="5" fill="#fff" />
        </g>
      </svg>
      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
        You → Faculty of Science
      </span>
      <span className="absolute bottom-3 right-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-fg">
        8 min walk · 650 m
      </span>
    </div>
  );
}

/** Five-day week with a few class blocks. */
function MiniWeek() {
  const days = ["M", "T", "W", "T", "F"];
  const blocks: [number, number, number, string][] = [
    [0, 0, 2, "#f2ff49"],
    [1, 1, 2, "#34d399"],
    [2, 0, 1, "#f2c230"],
    [2, 3, 2, "#a78bfa"],
    [3, 2, 2, "#f2ff49"],
    [4, 0, 2, "#fb7185"],
  ];
  return (
    <div className="mt-4 grid grid-cols-5 gap-1.5">
      {days.map((d, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <span className="text-center text-[10px] font-medium text-text-muted">{d}</span>
          <div className="relative h-24 rounded-md bg-white/[0.03]">
            {blocks
              .filter((b) => b[0] === i)
              .map((b, k) => (
                <span
                  key={k}
                  className="absolute inset-x-0.5 rounded-[4px]"
                  style={{ top: `${b[1] * 18 + 2}%`, height: `${b[2] * 18}%`, background: b[3], opacity: 0.85 }}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** A slice of the top-down freshers road with the shuttle. */
function MiniRoad() {
  return (
    <div className="relative h-44 shrink-0 overflow-hidden md:h-auto md:w-[44%]" aria-hidden>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <rect width="400" height="260" fill="#557538" />
        <rect x="140" width="120" height="260" fill="#3b3d41" />
        <rect x="128" width="12" height="260" fill="#b8b2a6" />
        <rect x="260" width="12" height="260" fill="#b8b2a6" />
        <g fill="#f2c230">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="198" y={i * 70 + 10} width="4" height="35" />
          ))}
        </g>
        <rect x="20" y="30" width="90" height="80" rx="3" fill="#9ca3a9" />
        <rect x="20" y="150" width="90" height="90" rx="3" fill="#a5503a" />
        <rect x="290" y="20" width="95" height="100" rx="3" fill="#7f8891" />
        <rect x="290" y="150" width="95" height="90" rx="3" fill="#3f8f3d" />
        <circle cx="118" cy="130" r="13" fill="#2c5a20" />
        <circle cx="282" cy="135" r="13" fill="#2c5a20" />
        {/* shuttle */}
        <g transform="translate(212 120)">
          <rect x="0" y="0" width="30" height="76" rx="5" fill="#f3f4f1" />
          <rect x="3" y="3" width="24" height="9" rx="2" fill="#1e293b" />
          <rect x="1" y="14" width="2" height="56" fill="#1d4ed8" />
          <rect x="27" y="14" width="2" height="56" fill="#1d4ed8" />
          <rect x="9" y="26" width="12" height="10" rx="1.5" fill="#d1d5db" />
          <rect x="3" y="73" width="5" height="2" fill="#ef4444" />
          <rect x="22" y="73" width="5" height="2" fill="#ef4444" />
        </g>
      </svg>
    </div>
  );
}
