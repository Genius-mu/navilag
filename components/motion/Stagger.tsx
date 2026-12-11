/**
 * NaviLag — Stagger + StaggerItem
 *
 * For grids and lists whose children should rise into view one after
 * another. Pure CSS (see `.nv-stagger` in globals.css): items are visible
 * from first paint; supporting browsers add a scroll-driven rise with a
 * small per-item offset. No JavaScript needed.
 */

import type { CSSProperties, ReactNode } from "react";

export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  delayChildren?: number;
}) {
  return <div className={`nv-stagger ${className ?? ""}`}>{children}</div>;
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
    <div className={`nv-reveal ${className ?? ""}`} style={{ "--nv-y": `${y}px` } as CSSProperties}>
      {children}
    </div>
  );
}
