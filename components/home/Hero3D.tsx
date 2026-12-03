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

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

type Box = { x: number; y: number; w: number; d: number; h: number; color: string; label?: string };

// Plate is 560 × 440. Coordinates are in plate pixels.
const BUILDINGS: Box[] = [
  { x: 250, y: 150, w: 54, d: 44, h: 150, color: "#a78bfa", label: "Senate" },
  { x: 170, y: 210, w: 70, d: 46, h: 46, color: "#22d3ee", label: "Library" },
  { x: 330, y: 230, w: 76, d: 40, h: 58, color: "#3b9eff" },
  { x: 120, y: 120, w: 60, d: 50, h: 40, color: "#3b9eff" },
  { x: 380, y: 120, w: 46, d: 70, h: 70, color: "#3b9eff", label: "Sci" },
  { x: 90, y: 300, w: 80, d: 38, h: 52, color: "#fbbf24", label: "Jaja" },
  { x: 210, y: 320, w: 50, d: 50, h: 34, color: "#fb7185" },
  { x: 460, y: 320, w: 54, d: 56, h: 86, color: "#fbbf24", label: "Moremi" },
  { x: 300, y: 330, w: 70, d: 34, h: 28, color: "#34d399" },
];

const ROUTE = "M 70 400 C 120 380, 150 360, 190 300 S 260 290, 300 300 S 380 300, 420 230 S 460 200, 470 250";

export default function Hero3D({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 });
  const sy = useSpring(my, { stiffness: 90, damping: 18 });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const tiltFromPointer = useTransform(sy, [-1, 1], [62, 48]);
  const tiltFromScroll = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const rotateX = useTransform(() => tiltFromPointer.get() + tiltFromScroll.get());
  const rotateZ = useTransform(sx, [-1, 1], [-36, -18]);
  const sink = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`hero3d relative select-none ${className}`}
      aria-hidden
    >
      <motion.div
        className="hero3d__stage"
        style={reduce ? undefined : { y: sink, scale }}
      >
        <div className="hero3d__fit">
          <motion.div
            className="hero3d__plate"
            style={
              reduce
                ? { transform: "rotateX(56deg) rotateZ(-28deg)" }
                : { rotateX, rotateZ }
            }
          >
            {/* Ground */}
            <div className="hero3d__ground" />
            <div className="hero3d__lagoon" />

            {/* Roads + route */}
            <svg className="hero3d__svg" viewBox="0 0 560 440">
              <path d="M 0 270 L 560 250" className="hero3d__road" />
              <path d="M 150 0 L 230 440" className="hero3d__road" />
              <path d="M 360 0 Q 340 200 420 440" className="hero3d__road" />
              <path d={ROUTE} className="hero3d__route-glow" />
              <path d={ROUTE} className={`hero3d__route ${reduce ? "" : "is-drawing"}`} />
              {!reduce && (
                <circle r="7" className="hero3d__walker">
                  <animateMotion dur="5s" repeatCount="indefinite" path={ROUTE} />
                </circle>
              )}
            </svg>

            {/* Buildings */}
            {BUILDINGS.map((b, i) => (
              <Building key={i} {...b} delay={reduce ? 0 : 0.15 + i * 0.07} />
            ))}

            {/* Standing pins (start + destination) */}
            <Pin x={70} y={400} color="#22d3ee" label="You" />
            <Pin x={470} y={250} color="#3b9eff" label="Lecture" big />
          </motion.div>
        </div>
      </motion.div>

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
