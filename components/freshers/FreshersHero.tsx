"use client";

/**
 * NaviLag — FreshersHero
 *
 * Opening card for the Freshers page. Sits on a solid panel beside the
 * road scene. Light on purpose: a one-off entrance animation, nothing
 * tied to scroll or pointer, so scrolling stays smooth.
 */

import Link from "next/link";
import { ArrowRight, Bus, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export default function FreshersHero() {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] as const },
        };

  return (
    <section className="relative z-10 flex min-h-[80svh] items-center px-4 pb-44 pt-6 md:min-h-[86svh] md:pb-16 md:pt-8 md:px-10">
      <div className="road-panel mx-auto w-full max-w-3xl rounded-3xl p-7 md:p-12 lg:ml-[5vw] lg:mr-0 lg:max-w-[min(660px,54vw)]">
        <motion.div
          {...enter(0)}
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-white/80"
        >
          <Bus className="h-3.5 w-3.5 text-[#f2c230]" />
          Freshers guide · Week one
        </motion.div>

        <motion.h1
          {...enter(0.08)}
          className="mt-6 font-display text-5xl font-bold leading-[0.92] tracking-[-0.035em] text-white md:text-7xl"
        >
          Welcome to
          <br />
          <span className="relative inline-block">
            UNILAG.
            <span aria-hidden className="road-hero-dash absolute -bottom-2 left-0 h-[6px] w-full md:-bottom-3 md:h-2" />
          </span>
        </motion.h1>

        <motion.p {...enter(0.18)} className="mt-8 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
          New campus. New faces. Same question everyone asks:{" "}
          <span className="font-semibold text-[#f2c230]">&ldquo;Please, where is…?&rdquo;</span> This is your cheat
          sheet for week one.
        </motion.p>

        <motion.div {...enter(0.26)} className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/map"
            className="group inline-flex items-center gap-2 rounded-full bg-[#f2c230] px-6 py-3 text-sm font-semibold text-[#15171b] transition-transform hover:-translate-y-0.5"
          >
            <MapPin className="h-4 w-4" />
            Open the map
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#start"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Start the guide
          </a>
        </motion.div>

        <motion.p {...enter(0.34)} className="mt-8 flex items-center gap-2 text-xs text-white/50">
          <span className="road-scroll-dot" /> Scroll to drive the shuttle
        </motion.p>
      </div>
    </section>
  );
}
