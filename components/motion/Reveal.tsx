"use client";

/**
 * NaviLag — Reveal
 *
 * Fades and lifts its children into view as they scroll into the
 * viewport. The workhorse of the whole motion pass — wrap any section
 * or element in it.
 *
 * Craft notes:
 *   - Movement is small (16px). Big travel reads as gimmicky; a short
 *     rise reads as "considered".
 *   - Fires once (`viewport once`), so scrolling back up doesn't
 *     re-trigger — re-animating on every pass is nauseating.
 *   - Honours prefers-reduced-motion: those users get the content
 *     instantly, no movement, no fade delay.
 *   - `delay` lets callers stagger siblings by hand when a full
 *     Stagger container is overkill.
 */

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export default function Reveal({
  children,
  delay = 0,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  /** Vertical travel in px. Keep it small. */
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.22, 1, 0.36, 1], // a soft, expensive-feeling ease-out
      }}
    >
      {children}
    </motion.div>
  );
}
