"use client";

/**
 * NaviLag — FreshersHero
 *
 * Big extruded 3D title that leans toward the pointer, with campus
 * "name tags" floating around it like an anime title card.
 */

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const TAGS = [
  { label: "Senate", x: "-8%", y: "-18%", d: 0 },
  { label: "Jaja Hall", x: "86%", y: "-6%", d: 0.6 },
  { label: "Main Library", x: "-4%", y: "92%", d: 1.2 },
  { label: "Faculty of Science", x: "70%", y: "100%", d: 1.8 },
];

export default function FreshersHero() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 60, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 60, damping: 16 });
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 500], [0, -80]);
  const fade = useTransform(scrollY, [0, 450], [1, 0.2]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <section className="relative z-10 flex min-h-[88svh] items-center px-6 pb-20 pt-10 md:px-10">
      <motion.div className="mx-auto w-full max-w-4xl" style={reduce ? undefined : { y: lift, opacity: fade }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white/85 backdrop-blur-md"
        >
          <Sparkles className="h-3 w-3 text-amber-300" />
          Episode 1 · Your first week
        </motion.div>

        <div className="mt-6 [perspective:1100px]">
          <motion.h1
            className="anime-title relative font-display text-[15vw] font-bold leading-[0.88] tracking-[-0.04em] text-white [transform-style:preserve-3d] md:text-[8.5rem]"
            style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
            initial={reduce ? false : { opacity: 0, rotateX: 40, y: 40 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="block text-[0.42em] font-semibold tracking-[-0.02em] text-white/85">Welcome to</span>
            <span className="anime-title-main block">UNILAG.</span>

            {TAGS.map((t) => (
              <motion.span
                key={t.label}
                className="absolute hidden gap-1.5 md:block"
                style={{ left: t.x, top: t.y, translateZ: 60 }}
                initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + t.d * 0.3, type: "spring", stiffness: 200, damping: 14 }}
              >
                <span
                  className="anime-tag inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-[#1a1236]/60 px-3 py-1.5 text-[13px] font-medium tracking-normal text-white/90 shadow-lg backdrop-blur-md"
                  style={{ animationDelay: `${t.d}s` }}
                >
                  <MapPin className="h-3.5 w-3.5 text-rose-300" />
                  {t.label}
                </span>
              </motion.span>
            ))}
          </motion.h1>
        </div>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="mt-8 max-w-xl text-base leading-relaxed text-white/85 [text-shadow:0_2px_12px_rgba(20,10,40,0.7)] md:text-lg"
        >
          New campus. New faces. Same question everyone asks:{" "}
          <span className="font-semibold text-amber-200">&ldquo;Please, where is…?&rdquo;</span> This is your
          cheat sheet for week one.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link
            href="/map"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-rose-400 px-6 py-3 text-sm font-semibold text-[#1b1030] shadow-[0_10px_40px_-10px_rgba(255,150,120,0.8)] transition-transform hover:-translate-y-0.5"
          >
            <MapPin className="h-4 w-4" />
            Open the map
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#start"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            Start the guide
          </a>
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <div className="anime-cue absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-white/60 md:flex">
        Scroll
        <span className="h-8 w-px bg-gradient-to-b from-white/70 to-transparent" />
      </div>
    </section>
  );
}
