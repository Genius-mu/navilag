"use client";

/**
 * NaviLag — Interactive 3D hero pin
 *
 * A location pin rendered in CSS 3D that tilts toward the cursor on
 * desktop and gently floats on its own everywhere. Sits above a radar
 * base with a slow sweep. Zero external libraries — pure CSS transforms
 * and a tiny pointer handler.
 *
 * Craft:
 *   - The whole thing lives in a perspective container; the pin rotates
 *     in X/Y based on cursor offset from centre, clamped so it never
 *     flips or looks broken.
 *   - prefers-reduced-motion: the sweep and float stop, the pin sits
 *     still and upright. Interactivity is disabled too — no surprise
 *     movement for people who asked for none.
 *   - Touch devices skip pointer tracking (no cursor to follow) and get
 *     the ambient float instead.
 */

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";

export default function HeroPin({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reduce) return;
    const el = containerRef.current;
    if (!el) return;

    // Only track pointer on devices that actually have a hovering pointer
    const canHover = window.matchMedia("(hover: hover)").matches;
    if (!canHover) return;

    const handleMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // Offset from centre, normalized to [-1, 1]
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      // Clamp and scale to a tasteful tilt range (max ~18°)
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      setTilt({ x: clamp(dy) * -18, y: clamp(dx) * 18 });
    };

    const reset = () => setTilt({ x: 0, y: 0 });

    window.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", reset);
    };
  }, [reduce]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ perspective: "800px" }}
      aria-hidden
    >
      <div
        className="relative grid place-items-center"
        style={{ width: "260px", height: "260px" }}
      >
        {/* Radar base */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 8%, transparent) 0%, transparent 70%)",
          }}
        />
        {/* Radar rings */}
        {[0.4, 0.7, 1].map((scale, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-accent/15"
            style={{
              width: `${scale * 100}%`,
              height: `${scale * 100}%`,
            }}
          />
        ))}

        {/* Radar sweep — a rotating conic wedge */}
        {!reduce && (
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, color-mix(in srgb, var(--accent) 22%, transparent) 0deg, transparent 55deg)",
              animation: "navilag-sweep 4s linear infinite",
              maskImage: "radial-gradient(circle, black 70%, transparent 71%)",
              WebkitMaskImage:
                "radial-gradient(circle, black 70%, transparent 71%)",
            }}
          />
        )}

        {/* The pin — tilts toward cursor, floats ambiently */}
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: "transform 0.25s ease-out",
          }}
        >
          <div
            className={reduce ? "" : "navilag-float"}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Pin shadow on the base */}
            <div
              className="absolute left-1/2 top-1/2 -z-10 h-4 w-16 -translate-x-1/2 rounded-full"
              style={{
                background: "rgba(0,0,0,0.35)",
                filter: "blur(8px)",
                transform: "translate(-50%, 60px) rotateX(70deg)",
              }}
            />
            {/* Pin body */}
            <div
              className="relative grid h-24 w-24 place-items-center rounded-[28px] bg-accent shadow-2xl"
              style={{
                boxShadow:
                  "0 20px 60px color-mix(in srgb, var(--accent) 35%, transparent)",
              }}
            >
              <MapPin className="h-12 w-12 text-accent-fg" strokeWidth={2.5} />
              {/* Specular highlight */}
              <div
                className="pointer-events-none absolute inset-0 rounded-[28px]"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.25) 0%, transparent 40%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
