"use client";

/**
 * NaviLag — Parallax
 *
 * Moves its children at a fraction of scroll speed as they pass through
 * the viewport, creating depth without hijacking the scroll. The user
 * scrolls normally; layers just drift at different rates.
 *
 * This is the honest kind of parallax — no scroll-jacking, no locking
 * the page. Disabled entirely under prefers-reduced-motion.
 *
 * `speed`:  positive = moves up slower than scroll (recedes),
 *           negative = moves opposite (comes forward). Keep it small
 *           (0.1–0.3); large values look seasick.
 */

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import type { ReactNode } from "react";

export default function Parallax({
  children,
  speed = 0.2,
  className,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Map scroll progress (0→1) to a vertical drift in px.
  const range = 120 * speed;
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}