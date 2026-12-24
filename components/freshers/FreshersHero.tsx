/**
 * NaviLag — FreshersHero
 *
 * Opening card for the Freshers page. Sits on a solid panel beside the
 * road scene. Server component with a CSS-only entrance (`.hero-in`), so
 * the headline paints immediately without waiting for JavaScript.
 */

import Link from "next/link";
import { ArrowRight, Bus, ClipboardCheck, Lightbulb, MapPin, Map as MapIcon } from "lucide-react";

const INSIDE = [
  { href: "#start", icon: MapPin, label: "First 4 places" },
  { href: "#checklist", icon: ClipboardCheck, label: "Screening checklist" },
  { href: "#places", icon: MapIcon, label: "Every place you\u2019ll need" },
  { href: "#tips", icon: Lightbulb, label: "Tips from older students" },
];

export default function FreshersHero() {
  return (
    <section className="relative z-10 flex min-h-[80svh] items-center px-4 pb-44 pt-6 md:min-h-[86svh] md:pb-16 md:pt-8 md:px-10">
      <div className="road-panel mx-auto w-full max-w-3xl rounded-3xl p-7 md:p-12 lg:ml-[5vw] lg:mr-0 lg:max-w-[min(660px,54vw)]">
        <div className="hero-in inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-white/80"
        >
          <Bus className="h-3.5 w-3.5 text-[#f2c230]" />
          Freshers guide · Week one
        </div>

        <h1 className="hero-in mt-6 font-display text-5xl font-bold leading-[0.92] tracking-[-0.035em] text-white md:text-7xl"
        >
          Welcome to
          <br />
          <span className="relative inline-block">
            UNILAG.
            <span aria-hidden className="road-hero-dash absolute -bottom-2 left-0 h-[6px] w-full md:-bottom-3 md:h-2" />
          </span>
        </h1>

        <p className="hero-in mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
          Everything you need for week one, in one place.
        </p>

        <div className="hero-in mt-6 grid grid-cols-2 gap-2.5">
          {INSIDE.map(({ href, icon: Icon, label }) => (
            <a key={href} href={href} className="btn-3d-dark flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-white md:text-sm">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#f2c230]/15 text-[#f2c230]">
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </a>
          ))}
        </div>

        <div className="hero-in mt-8 flex flex-wrap gap-3">
          <Link
            href="/map"
            className="btn-3d group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
          >
            <MapPin className="h-4 w-4" />
            Open the map
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <p className="hero-in mt-8 flex items-center gap-2 text-xs text-white/50">
          <span className="road-scroll-dot" /> Scroll to drive the shuttle
        </p>
      </div>
    </section>
  );
}
