"use client";

/**
 * NaviLag — PointerTilt
 *
 * Writes the pointer position into CSS variables (--px, --py, -1..1) on
 * its element so 3D scenes inside can lean toward the mouse purely in
 * CSS. No React re-renders, no animation library. Touch and reduced
 * motion leave the scene at rest.
 */

import type { ReactNode } from "react";

export default function PointerTilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`nv-tilt ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        e.currentTarget.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--px", "0");
        e.currentTarget.style.setProperty("--py", "0");
      }}
    >
      {children}
    </div>
  );
}
