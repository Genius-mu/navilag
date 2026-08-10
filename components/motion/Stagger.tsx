"use client";

/**
 * NaviLag — Stagger + StaggerItem
 *
 * For grids and lists where children should appear in sequence rather
 * than all at once. Wrap the container in <Stagger> and each child in
 * <StaggerItem>.
 *
 * The sequence is what sells it: a 60ms gap between items is enough to
 * read as intentional cascade without making the user wait. Longer gaps
 * feel slow; simultaneous feels cheap.
 */

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Stagger({
  children,
  className,
  delayChildren = 0,
}: {
  children: ReactNode;
  className?: string;
  delayChildren?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView={reduce ? undefined : "visible"}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
            delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
