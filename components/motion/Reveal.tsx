/**
 * NaviLag — Reveal
 *
 * Lifts its children into view as they scroll into the viewport.
 *
 * This is pure CSS (see `.nv-reveal` in globals.css): content is visible
 * from the very first paint, even before any JavaScript runs. Browsers
 * that support scroll-driven animations (`animation-timeline: view()`)
 * add the gentle rise; others simply show the content. Reduced-motion
 * users never get movement.
 *
 * It used to be a framer-motion component that started every section at
 * opacity 0 until JavaScript loaded, which held the whole page back.
 *
 * `delay` and `y` are kept for API compatibility; `y` sets the travel.
 */

import type { CSSProperties, ReactNode } from "react";

export default function Reveal({
  children,
  y = 16,
  className,
}: {
  children: ReactNode;
  delay?: number;
  /** Vertical travel in px. Keep it small. */
  y?: number;
  className?: string;
}) {
  return (
    <div className={`nv-reveal ${className ?? ""}`} style={{ "--nv-y": `${y}px` } as CSSProperties}>
      {children}
    </div>
  );
}
