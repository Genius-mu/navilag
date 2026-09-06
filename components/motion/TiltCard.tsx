"use client";

/**
 * NaviLag — TiltCard
 *
 * Wraps a child and tilts it in 3D toward the cursor. Used on the hero
 * map preview so it feels physical and alive without adding a competing
 * decorative element.
 *
 * Restrained on purpose: max ~8° tilt (subtle, not a novelty toy), only
 * on devices with a real hovering pointer, and fully disabled under
 * prefers-reduced-motion.
 */

import { useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

export default function TiltCard({
  children,
  className,
  max = 8,
}: {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees. Keep it small. */
  max?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    setT({
      x: Math.max(-1, Math.min(1, dy)) * -max,
      y: Math.max(-1, Math.min(1, dx)) * max,
    });
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{ perspective: "1000px" }}
      onPointerMove={onMove}
      onPointerLeave={() => setT({ x: 0, y: 0 })}
    >
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${t.x}deg) rotateY(${t.y}deg)`,
          transition: "transform 0.3s ease-out",
        }}
      >
        {children}
      </div>
    </div>
  );
}
