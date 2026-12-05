"use client";

/**
 * NaviLag — AnimeSkyScene
 *
 * A painterly, anime-style golden-hour world that sits behind the
 * Freshers page: layered sky, a low sun with slow god-rays, drifting
 * cumulus clouds, a campus skyline (Senate-style tower) over the
 * lagoon, birds, swaying palms and floating light motes.
 *
 * Scroll turns the day into night: the sun sinks, stars fade in and
 * the windows light up. Pointer movement adds gentle parallax.
 *
 * Everything is SVG/CSS + one small canvas — no image downloads.
 * Reduced-motion users get a still frame.
 */

import { useEffect, useMemo, useRef } from "react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

// Deterministic PRNG so server and client render the same stars/windows.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function AnimeSkyScene() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  // Day → night as the page is read
  const night = useTransform(scrollYProgress, [0, 0.7], [0, 0.82]);
  const starsOpacity = useTransform(scrollYProgress, [0.15, 0.7], [0, 1]);
  const sunY = useTransform(scrollYProgress, [0, 0.8], [0, 140]);
  const sunGlow = useTransform(scrollYProgress, [0, 0.8], [1, 0.35]);
  const windowsOn = useTransform(scrollYProgress, [0.1, 0.6], [0.25, 1]);
  const cloudsY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const skylineY = useTransform(scrollYProgress, [0, 1], [0, 30]);

  // Pointer parallax (spring-smoothed)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const sy = useSpring(my, { stiffness: 40, damping: 18 });
  const farX = useTransform(sx, (v) => v * -8);
  const midX = useTransform(sx, (v) => v * -18);
  const nearX = useTransform(sx, (v) => v * -34);
  const nearY = useTransform(sy, (v) => v * -10);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 90 }, () => ({
      x: r() * 100,
      y: r() * 55,
      s: r() * 1.6 + 0.4,
      d: r() * 4,
    }));
  }, []);

  return (
    <div
      aria-hidden
      className="anime-scene pointer-events-none fixed inset-0 z-0 h-[100lvh] w-full overflow-hidden"
    >
      {/* Sky */}
      <div className="absolute inset-0 anime-sky" />

      {/* Stars (fade in with night) */}
      <motion.div className="absolute inset-0" style={{ opacity: starsOpacity }}>
        {stars.map((st, i) => (
          <span
            key={i}
            className="anime-star absolute rounded-full bg-white"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: st.s,
              height: st.s,
              animationDelay: `${st.d}s`,
            }}
          />
        ))}
      </motion.div>

      {/* Sun, bloom and god-rays */}
      <motion.div
        className="absolute left-[62%] top-[46%] -translate-x-1/2"
        style={{ y: sunY, opacity: sunGlow }}
      >
        <div className="anime-rays absolute left-1/2 top-1/2 h-[160vmax] w-[160vmax] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute left-1/2 top-1/2 h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,150,0.55),rgba(255,140,120,0.18)_45%,transparent_70%)]" />
        <div className="relative h-[13vmin] w-[13vmin] rounded-full bg-[radial-gradient(circle_at_45%_40%,#fff7e0,#ffd38a_45%,#ff9f6e_80%)] shadow-[0_0_80px_30px_rgba(255,190,120,0.45)]" />
      </motion.div>

      {/* Clouds — three depths drifting at different speeds */}
      <motion.div className="absolute inset-x-0 top-[6%]" style={{ y: cloudsY, x: farX }}>
        <CloudBand className="anime-drift-slow opacity-60" scale={0.7} seed={3} />
      </motion.div>
      <motion.div className="absolute inset-x-0 top-[18%]" style={{ y: cloudsY, x: midX }}>
        <CloudBand className="anime-drift-mid opacity-80" scale={1} seed={11} />
      </motion.div>
      <motion.div className="absolute inset-x-0 top-[40%]" style={{ y: cloudsY, x: nearX }}>
        <CloudBand className="anime-drift-fast opacity-70" scale={1.2} seed={23} />
      </motion.div>

      {/* Birds */}
      {!reduce && (
        <div className="absolute inset-x-0 top-[26%]">
          <Bird className="anime-bird" style={{ animationDelay: "0s", top: 0 }} />
          <Bird className="anime-bird" style={{ animationDelay: "-3s", top: 22, scale: "0.8" }} />
          <Bird className="anime-bird" style={{ animationDelay: "-9s", top: 60, scale: "0.6" }} />
          <Bird className="anime-bird anime-bird-slow" style={{ animationDelay: "-14s", top: 110, scale: "0.7" }} />
        </div>
      )}

      {/* Skyline + lagoon */}
      <motion.div className="absolute inset-x-0 bottom-[21.5%] h-[32%]" style={{ y: skylineY, x: farX }}>
        <Skyline windowsOn={windowsOn} />
      </motion.div>

      {/* Lagoon */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] anime-water">
        <div className="anime-sun-reflect absolute bottom-0 left-[62%] h-full w-[18vmin] -translate-x-1/2" />
        <div className="anime-shimmer absolute inset-0" />
      </div>

      {/* Foreground palms */}
      <motion.div className="absolute inset-0" style={{ x: nearX, y: nearY }}>
        <Palm className="anime-sway absolute -left-20 bottom-[-4%] h-[40vh] origin-bottom md:-left-4 md:h-[62vh]" />
        <Palm
          className="anime-sway anime-sway-alt absolute -right-20 bottom-[-6%] h-[36vh] origin-bottom md:-right-6 md:h-[52vh]"
          flip
        />
      </motion.div>

      {/* Night tint */}
      <motion.div
        className="absolute inset-0 bg-[linear-gradient(180deg,#05061a_0%,#0b0d2b_55%,#0a0c1f_100%)] mix-blend-multiply"
        style={{ opacity: night }}
      />

      {/* Floating light motes */}
      <Motes reduce={!!reduce} />

      {/* Readability vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_40%,rgba(5,6,20,0.55)_100%)]" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Clouds
// ---------------------------------------------------------------------------

function CloudBand({ className, scale, seed }: { className: string; scale: number; seed: number }) {
  const clouds = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 4 }, (_, i) => ({
      x: i * 25 + r() * 10,
      y: r() * 40,
      w: 160 + r() * 140,
      puffs: Array.from({ length: 7 }, () => ({
        cx: r(),
        cy: r(),
        r: 0.18 + r() * 0.2,
      })),
    }));
  }, [seed]);

  const band = (key: string) => (
    <div key={key} className="relative h-[22vh] w-1/2 shrink-0">
      {clouds.map((c, i) => (
        <svg
          key={i}
          viewBox="0 0 100 50"
          className="absolute overflow-visible"
          style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w * scale, height: c.w * scale * 0.5 }}
        >
          <defs>
            <filter id={`cf-${seed}-${i}-${key}`} x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed={seed + i} />
              <feDisplacementMap in="SourceGraphic" scale="7" />
              <feGaussianBlur stdDeviation="0.7" />
            </filter>
            <linearGradient id={`cg-${seed}-${i}-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff1e2" />
              <stop offset="45%" stopColor="#ffc1b0" />
              <stop offset="100%" stopColor="#8a68b8" />
            </linearGradient>
          </defs>
          <g filter={`url(#cf-${seed}-${i}-${key})`}>
            <g fill={`url(#cg-${seed}-${i}-${key})`}>
              <ellipse cx="50" cy="38" rx="44" ry="9" />
              {c.puffs.map((p, k) => (
                <circle key={k} cx={12 + p.cx * 76} cy={22 + p.cy * 14} r={p.r * 46} />
              ))}
            </g>
            {/* sun-side rim light */}
            <g fill="#fff6e8" opacity="0.55">
              {c.puffs.slice(0, 4).map((p, k) => (
                <circle key={k} cx={14 + p.cx * 76} cy={18 + p.cy * 14} r={p.r * 26} />
              ))}
            </g>
            {/* underside shade */}
            <ellipse cx="50" cy="42" rx="40" ry="5" fill="#5b3f8c" opacity="0.45" />
          </g>
        </svg>
      ))}
    </div>
  );

  return <div className={`flex w-[200%] will-change-transform ${className}`}>{[band("a"), band("b")]}</div>;
}

// ---------------------------------------------------------------------------
// Skyline (campus silhouettes with lit windows)
// ---------------------------------------------------------------------------

type B = { x: number; w: number; h: number; tower?: boolean };
const BUILDINGS: B[] = [
  { x: 40, w: 90, h: 70 },
  { x: 140, w: 60, h: 110 },
  { x: 210, w: 120, h: 80 },
  { x: 345, w: 70, h: 140 },
  { x: 425, w: 140, h: 90 },
  { x: 580, w: 80, h: 120 },
  { x: 680, w: 110, h: 75 },
  { x: 805, w: 60, h: 100 },
  { x: 880, w: 74, h: 250, tower: true }, // Senate-style tower
  { x: 970, w: 120, h: 95 },
  { x: 1105, w: 70, h: 130 },
  { x: 1190, w: 130, h: 85 },
  { x: 1335, w: 90, h: 115 },
];

function Skyline({ windowsOn }: { windowsOn: MotionValue<number> }) {
  const windows = useMemo(() => {
    const r = rng(42);
    const out: { x: number; y: number; d: number }[] = [];
    for (const b of BUILDINGS) {
      const cols = Math.max(2, Math.floor(b.w / 14));
      const rows = Math.max(2, Math.floor(b.h / (b.tower ? 12 : 16)));
      for (let c = 0; c < cols; c++)
        for (let rr = 0; rr < rows; rr++)
          if (r() > (b.tower ? 0.35 : 0.6))
            out.push({ x: b.x + 6 + c * ((b.w - 12) / cols), y: 320 - b.h + 10 + rr * (b.tower ? 12 : 16), d: r() * 6 });
    }
    return out;
  }, []);

  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="sky-bld" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2a5e" />
          <stop offset="100%" stopColor="#150f2c" />
        </linearGradient>
        <linearGradient id="sky-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7d4f8f" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#3b2a5e" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* distant tree line */}
      <path
        d="M0 270 Q60 240 120 262 T240 255 T380 262 T520 250 T660 262 T800 252 T940 262 T1080 248 T1220 262 T1360 254 T1440 260 V320 H0Z"
        fill="url(#sky-far)"
      />
      {BUILDINGS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={320 - b.h} width={b.w} height={b.h} fill="url(#sky-bld)" />
          {/* rim light from the sun side */}
          <rect x={b.x + b.w - 3} y={320 - b.h} width={3} height={b.h} fill="#ff9f7a" opacity="0.35" />
          {b.tower && (
            <>
              <rect x={b.x + 10} y={320 - b.h - 18} width={b.w - 20} height={18} fill="url(#sky-bld)" />
              <rect x={b.x + b.w / 2 - 1} y={320 - b.h - 44} width={2} height={26} fill="#2a1f48" />
              <circle cx={b.x + b.w / 2} cy={320 - b.h - 46} r={2.5} className="anime-beacon" fill="#ff5d6c" />
            </>
          )}
        </g>
      ))}
      <motion.g style={{ opacity: windowsOn }}>
        {windows.map((w, i) => (
          <rect
            key={i}
            x={w.x}
            y={w.y}
            width={5}
            height={6}
            rx={1}
            fill="#ffd98a"
            className="anime-window"
            style={{ animationDelay: `${w.d}s` }}
          />
        ))}
      </motion.g>
      {/* shoreline */}
      <rect x="0" y="312" width="1440" height="8" fill="#120c26" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Birds & palms
// ---------------------------------------------------------------------------

function Bird({ className, style }: { className: string; style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 10" className={`absolute h-3 w-7 ${className}`} style={style}>
      <path className="anime-wing" d="M0 6 Q6 0 12 6 Q18 0 24 6" stroke="#2a1a3e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Palm({ className, flip }: { className: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 200 400" className={className}>
      <g fill="#0d0a1c" transform={flip ? "translate(200 0) scale(-1 1)" : undefined}>
        <path d="M96 400 C98 300 104 220 120 140 L128 142 C114 222 110 300 110 400Z" />
        <path d="M122 140 C80 110 40 112 6 140 C44 120 84 124 118 150Z" />
        <path d="M122 140 C100 96 60 70 20 70 C60 84 92 110 116 150Z" />
        <path d="M124 138 C130 92 160 60 196 52 C166 72 140 100 130 146Z" />
        <path d="M124 140 C160 120 190 128 200 160 C176 140 150 138 126 150Z" />
        <path d="M122 140 C120 100 110 66 90 40 C116 62 130 96 128 146Z" />
        <path d="M120 144 C96 150 70 172 58 210 C80 182 100 166 124 152Z" />
        <circle cx="120" cy="146" r="7" />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Light motes (one canvas)
// ---------------------------------------------------------------------------

function Motes({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = w < 640 ? 22 : 48;
    const r = rng(99);
    const motes = Array.from({ length: count }, () => ({
      x: r() * w,
      y: r() * h,
      s: r() * 2.2 + 0.6,
      v: r() * 0.25 + 0.08,
      p: r() * Math.PI * 2,
    }));

    let raf = 0;
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        const a = 0.35 + 0.35 * Math.sin(t * 0.02 + m.p);
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.s * 5);
        g.addColorStop(0, `rgba(255,224,170,${a})`);
        g.addColorStop(1, "rgba(255,224,170,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.s * 5, 0, Math.PI * 2);
        ctx.fill();
        if (!reduce) {
          m.y -= m.v;
          m.x += Math.sin(t * 0.01 + m.p) * 0.2;
          if (m.y < -10) {
            m.y = h + 10;
            m.x = Math.random() * w;
          }
        }
      }
      t++;
      if (!reduce && !document.hidden) raf = requestAnimationFrame(draw);
    };
    draw();

    const onVis = () => {
      if (!document.hidden && !reduce) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduce]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
