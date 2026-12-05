"use client";

/**
 * NaviLag — RoadScene
 *
 * A top-down UNILAG road that runs down the page, with buildings, trees,
 * lamps, parked cars and a sports field on both sides. A campus shuttle
 * sits in the right lane; scrolling drives it (the world slides past),
 * stopping the scroll stops the bus (brake lights come on), scrolling
 * up reverses it.
 *
 * Performance: everything that moves lives in ONE layer that is moved
 * with a single transform per frame (compositor only, no repaint), and
 * the movement is tied 1:1 to scroll — no springs, no easing lag. No
 * blur, no SVG filters.
 */

import { useEffect, useRef } from "react";

const TILE = 1600; // px — every repeating pattern divides this

type Bld = { y: number; w: number; h: number; roof: string; name: string; kind?: "clinic" | "tower" };
type Side = { buildings: Bld[]; field?: { y: number; h: number }; cars: { y: number; color: string }[] };

const LEFT: Side = {
  buildings: [
    { y: 60, w: 210, h: 270, roof: "#9ca3a9", name: "Senate Building", kind: "tower" },
    { y: 470, w: 230, h: 210, roof: "#a5503a", name: "Main Library" },
    { y: 830, w: 180, h: 160, roof: "#e4e4e0", name: "Health Centre", kind: "clinic" },
    { y: 1130, w: 220, h: 300, roof: "#8b939b", name: "Faculty of Arts" },
  ],
  cars: [
    { y: 380, color: "#b91c1c" },
    { y: 1040, color: "#e5e7eb" },
  ],
};

const RIGHT: Side = {
  buildings: [
    { y: 40, w: 230, h: 240, roof: "#7f8891", name: "Faculty of Science" },
    { y: 820, w: 210, h: 270, roof: "#b8613f", name: "Jaja Hall" },
    { y: 1200, w: 230, h: 260, roof: "#949ba3", name: "Faculty of Engineering" },
  ],
  field: { y: 360, h: 380 },
  cars: [
    { y: 300, color: "#1f2937" },
    { y: 1130, color: "#2563eb" },
  ],
};

export default function RoadScene() {
  const layer = useRef<HTMLDivElement>(null);
  const bus = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = window.scrollY;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;

    const apply = () => {
      raf = 0;
      const y = window.scrollY;
      const o = (y * 0.9) % TILE;
      if (layer.current) layer.current.style.transform = `translate3d(0, ${o - TILE}px, 0)`;
      const b = bus.current;
      if (b && y !== last) {
        b.dataset.moving = "1";
        b.dataset.dir = y > last ? "fwd" : "rev";
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => {
          b.dataset.moving = "0";
        }, 140);
      }
      last = y;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(stopTimer);
    };
  }, []);

  return (
    <div aria-hidden className="road-scene pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* everything that moves, two tiles tall */}
      <div ref={layer} className="absolute inset-x-0 top-0 will-change-transform" style={{ height: TILE * 2 }}>
        <div className="road-grass absolute inset-0" />
        <div className="road-asphalt" />
        <div className="road-walk road-walk-l absolute inset-y-0" />
        <div className="road-walk road-walk-r absolute inset-y-0" />
        <div className="road-kerb road-kerb-l absolute inset-y-0" />
        <div className="road-kerb road-kerb-r absolute inset-y-0" />
        <div className="road-edge road-edge-l absolute inset-y-0" />
        <div className="road-edge road-edge-r absolute inset-y-0" />
        <div className="road-dash absolute inset-y-0" />

        {[0, TILE].map((top) => (
          <div key={top} className="absolute inset-x-0" style={{ top, height: TILE }}>
            {/* road furniture */}
            <div className="road-zebra absolute" style={{ top: 760 }} />
            <div className="road-bump absolute" style={{ top: 1490 }} />
            <div className="road-text absolute" style={{ top: 1380 }}>SLOW</div>

            <SideColumn side={LEFT} align="l" />
            <SideColumn side={RIGHT} align="r" />
          </div>
        ))}
      </div>

      {/* the shuttle */}
      <div ref={bus} data-moving="0" data-dir="fwd" className="road-bus absolute">
        <Bus />
      </div>

      {/* darker strip behind the site header */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" />

      {/* light vignette for text contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(8,10,14,0.45))]" />
    </div>
  );
}

// ---------------------------------------------------------------------------

function SideColumn({ side, align }: { side: Side; align: "l" | "r" }) {
  const trees = [];
  for (let y = 20; y < TILE; y += 190) trees.push(y + (align === "l" ? 0 : 90));
  const lamps = [];
  for (let y = 100; y < TILE; y += 400) lamps.push(y + (align === "l" ? 0 : 200));

  return (
    <div className={`road-side road-side-${align} absolute inset-y-0`}>
      {/* buildings */}
      {side.buildings.map((b) => (
        <div
          key={b.name}
          className={`road-bld absolute ${b.kind === "tower" ? "road-bld-tower" : ""}`}
          style={{ top: b.y, height: b.h, width: `min(${b.w}px, 82%)`, background: b.roof }}
        >
          <span className="road-ac" style={{ top: "18%", left: "16%" }} />
          <span className="road-ac" style={{ top: "18%", left: "40%" }} />
          <span className="road-tank" style={{ bottom: "16%", left: "18%" }} />
          {b.kind === "clinic" && <span className="road-cross" />}
          <span className="road-sign">{b.name}</span>
        </div>
      ))}

      {/* sports field + fighters */}
      {side.field && (
        <div className="road-field absolute" style={{ top: side.field.y, height: side.field.h }}>
          <span className="road-field-lines" />
          <span className="road-sign">Sports Centre</span>
          <Fighters />
        </div>
      )}

      {/* trees (drawn over roof edges) along the verge */}
      {trees.map((y) => (
        <span key={`t${y}`} className="road-tree absolute" style={{ top: y }} />
      ))}

      {/* parked cars by the kerb */}
      {side.cars.map((c) => (
        <span key={`c${c.y}`} className="road-car absolute" style={{ top: c.y, background: c.color }}>
          <i />
        </span>
      ))}

      {/* street lamps */}
      {lamps.map((y) => (
        <span key={`l${y}`} className="road-lamp absolute" style={{ top: y }} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Campus shuttle, seen from above (front = top)
// ---------------------------------------------------------------------------

function Bus() {
  return (
    <svg viewBox="0 0 64 170" className="h-full w-full">
      {/* shadow */}
      <rect x="7" y="9" width="54" height="158" rx="10" fill="rgba(0,0,0,0.35)" />
      {/* mirrors */}
      <rect x="0" y="16" width="6" height="4" rx="1.5" fill="#111827" />
      <rect x="58" y="16" width="6" height="4" rx="1.5" fill="#111827" />
      {/* body */}
      <rect x="4" y="4" width="56" height="160" rx="9" fill="#f3f4f1" />
      {/* side windows */}
      <rect x="4" y="30" width="4" height="118" fill="#1f2937" />
      <rect x="56" y="30" width="4" height="118" fill="#1f2937" />
      {/* blue livery stripes */}
      <rect x="8" y="30" width="3" height="118" fill="#1d4ed8" />
      <rect x="53" y="30" width="3" height="118" fill="#1d4ed8" />
      {/* windscreen + rear glass */}
      <path d="M8 8 Q32 2 56 8 L54 24 Q32 20 10 24Z" fill="#1e293b" />
      <rect x="12" y="156" width="40" height="5" rx="2" fill="#1e293b" />
      {/* roof details */}
      <rect x="18" y="44" width="28" height="22" rx="3" fill="#d1d5db" />
      <rect x="21" y="47" width="22" height="16" rx="2" fill="#9ca3af" />
      <rect x="22" y="120" width="20" height="14" rx="2" fill="#d1d5db" />
      <text x="32" y="100" fill="#1d4ed8" fontSize="9" fontWeight="800" textAnchor="middle" transform="rotate(-90 32 100)" fontFamily="system-ui, sans-serif" letterSpacing="1">
        UNILAG
      </text>
      {/* lights */}
      <rect x="7" y="5" width="7" height="3" rx="1.5" fill="#fef3c7" />
      <rect x="50" y="5" width="7" height="3" rx="1.5" fill="#fef3c7" />
      <rect className="bus-brake" x="6" y="161" width="9" height="3" rx="1.5" />
      <rect className="bus-brake" x="49" y="161" width="9" height="3" rx="1.5" />
      <rect className="bus-reverse" x="27" y="162" width="10" height="2" rx="1" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Two original sparring characters on the field
// ---------------------------------------------------------------------------

function Fighters() {
  return (
    <svg viewBox="0 0 140 90" className="road-fighters absolute">
      <ellipse cx="46" cy="80" rx="16" ry="4" fill="rgba(0,0,0,0.3)" />
      <ellipse cx="94" cy="80" rx="16" ry="4" fill="rgba(0,0,0,0.3)" />

      {/* Fighter A — red jacket, white headband */}
      <g className="fa">
        <path d="M40 78 L44 58 L50 58 L54 78" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" fill="none" />
        <rect x="38" y="34" width="18" height="26" rx="6" fill="#dc2626" />
        <g className="fa-arm">
          <path d="M52 40 L66 42" stroke="#f1c7a3" strokeWidth="5" strokeLinecap="round" />
          <circle cx="68" cy="42" r="3.5" fill="#f1c7a3" />
        </g>
        <path d="M40 40 L34 48" stroke="#f1c7a3" strokeWidth="5" strokeLinecap="round" />
        <circle cx="47" cy="26" r="9" fill="#f1c7a3" />
        <path d="M38 24 Q47 12 56 22 L54 18 Q47 10 40 18Z" fill="#111827" />
        <rect x="38" y="22" width="18" height="3" fill="#f8fafc" />
        <path d="M38 23 L32 20 M38 24 L31 26" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Fighter B — teal outfit, long ponytail */}
      <g className="fb">
        <path d="M86 78 L90 58 L96 58 L100 78" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" fill="none" />
        <rect x="84" y="34" width="18" height="26" rx="6" fill="#0d9488" />
        <g className="fb-arm">
          <path d="M88 40 L76 36" stroke="#8d5a3b" strokeWidth="5" strokeLinecap="round" />
          <circle cx="74" cy="35" r="3.5" fill="#8d5a3b" />
        </g>
        <path d="M100 40 L106 48" stroke="#8d5a3b" strokeWidth="5" strokeLinecap="round" />
        <circle cx="93" cy="26" r="9" fill="#8d5a3b" />
        <path d="M84 24 Q93 12 102 22 L102 26 Q110 30 112 44 Q104 36 100 28 Q93 16 86 26Z" fill="#3b2314" />
      </g>

      {/* impact burst */}
      <g className="fx">
        <path d="M71 30 L74 37 L81 34 L76 40 L82 45 L74 44 L72 51 L69 44 L61 46 L67 40 L62 34 L69 37Z" fill="#facc15" />
        <circle cx="71" cy="40" r="3" fill="#fff" />
      </g>
    </svg>
  );
}
