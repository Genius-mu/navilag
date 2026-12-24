"use client";

/**
 * NaviLag — Hero3D
 *
 * A miniature 3D campus built from pure CSS transforms: a tilted ground
 * plate, extruded buildings, a lagoon edge, a glowing route being drawn,
 * a walker travelling it, and pins standing up off the ground.
 *
 * Interaction:
 *   - Pointer moves tilt/rotate the whole scene (spring-smoothed)
 *   - Scrolling past the hero tips it further back and sinks it
 * Reduced-motion users get a still, nicely-angled frame.
 */

import { useEffect, useRef } from "react";

type Box = { x: number; y: number; w: number; d: number; h: number; color: string; label?: string };

// Plate is 560 × 440. Coordinates are in plate pixels.
const BUILDINGS: Box[] = [
  { x: 250, y: 150, w: 54, d: 44, h: 150, color: "#a78bfa", label: "Senate" },
  { x: 170, y: 210, w: 70, d: 46, h: 46, color: "#22d3ee", label: "Library" },
  { x: 330, y: 230, w: 76, d: 40, h: 58, color: "#4c4c47" },
  { x: 120, y: 120, w: 60, d: 50, h: 40, color: "#b3fffc" },
  { x: 380, y: 120, w: 46, d: 70, h: 70, color: "#b3fffc", label: "Sci" },
  { x: 90, y: 300, w: 80, d: 38, h: 52, color: "#fbbf24", label: "Jaja" },
  { x: 210, y: 320, w: 50, d: 50, h: 34, color: "#fb7185" },
  { x: 460, y: 320, w: 54, d: 56, h: 86, color: "#fbbf24", label: "Moremi" },
  { x: 300, y: 330, w: 70, d: 34, h: 28, color: "#34d399" },
];

const ROUTE = "M 70 400 C 120 380, 150 360, 190 300 S 260 290, 300 300 S 380 300, 420 230 S 460 200, 470 250";

export default function Hero3D({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // Pointer tilt and scroll "sink" are written straight into CSS variables
  // (no React re-render, no animation library). CSS transitions smooth them.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        el.style.setProperty("--sp", p.toFixed(3));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    e.currentTarget.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--px", "0");
    e.currentTarget.style.setProperty("--py", "0");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`hero3d relative select-none ${className}`}
      aria-hidden
    >
      <div className="hero3d__stage hero3d__stage--live">
        <div className="hero3d__fit">
          <div className="hero3d__plate hero3d__plate--live">
            {/* Ground */}
            <div className="hero3d__ground" />
            <div className="hero3d__lagoon" />

            {/* Roads + route */}
            <svg className="hero3d__svg" viewBox="0 0 560 440">
              <path d="M 0 270 L 560 250" className="hero3d__road" />
              <path d="M 150 0 L 230 440" className="hero3d__road" />
              <path d="M 360 0 Q 340 200 420 440" className="hero3d__road" />
              <path d={ROUTE} className="hero3d__route-glow" />
              <path d={ROUTE} className="hero3d__route is-drawing" />
              <circle r="7" className="hero3d__walker">
                <animateMotion dur="5s" repeatCount="indefinite" path={ROUTE} />
              </circle>
            </svg>

            {/* Buildings */}
            {BUILDINGS.map((b, i) => (
              <Building key={i} {...b} delay={0.15 + i * 0.07} />
            ))}

            {/* Standing pins (start + destination) */}
            <Pin x={70} y={400} color="#22d3ee" label="You" />
            <Pin x={470} y={250} color="#f2ff49" label="Lecture" big />
          </div>
        </div>
      </div>

      {/* Soft floor glow */}
      <div className="hero3d__shadow" />
    </div>
  );
}

function Building({ x, y, w, d, h, color, label, delay }: Box & { delay: number }) {
  return (
    <div
      className="hero3d__bldg"
      style={
        {
          left: x,
          top: y,
          width: w,
          height: d,
          "--h": `${h}px`,
          "--c": color,
          animationDelay: `${delay}s`,
        } as React.CSSProperties
      }
    >
      <div className="hero3d__face hero3d__face--top" />
      <div className="hero3d__face hero3d__face--south" />
      <div className="hero3d__face hero3d__face--north" />
      <div className="hero3d__face hero3d__face--east" />
      <div className="hero3d__face hero3d__face--west" />
      {label && <span className="hero3d__tag">{label}</span>}
    </div>
  );
}

function Pin({ x, y, color, label, big }: { x: number; y: number; color: string; label: string; big?: boolean }) {
  return (
    <div
      className={`hero3d__pin ${big ? "is-big" : ""}`}
      style={{ left: x, top: y, "--c": color } as React.CSSProperties}
    >
      <div className="hero3d__pin-stand">
        <span className="hero3d__pin-label">{label}</span>
        <span className="hero3d__pin-head" />
        <span className="hero3d__pin-stem" />
      </div>
      <span className="hero3d__pin-ring" />
    </div>
  );
}
