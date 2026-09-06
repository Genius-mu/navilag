"use client";

/**
 * NaviLag — Route-drawing map preview
 *
 * The hero map mockup, but the accent route line animates itself from
 * start to destination as the card enters the viewport, using SVG
 * pathLength + a scroll-linked draw. Feels expensive; costs nothing but
 * a little math.
 *
 * Reduced motion: the line is simply drawn in full, no animation.
 */

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Route, Search } from "lucide-react";

export default function RouteDrawMap() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "start 0.35"],
  });

  // Draw the route as the card scrolls into view
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      ref={ref}
      className="relative aspect-[5/6] w-full overflow-hidden rounded-2xl border border-border-default bg-bg-elevated/40 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
    >
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
        }}
      />
      <svg
        viewBox="0 0 400 480"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="rgba(255,255,255,0.06)" strokeWidth="2" fill="none">
          <path d="M 0 120 Q 100 100 200 130 T 400 140" />
          <path d="M 50 0 L 80 200 L 120 300 L 160 480" />
          <path d="M 0 280 L 200 260 L 400 290" />
          <path d="M 240 0 L 220 240 L 280 360 L 300 480" />
          <path d="M 320 60 L 340 200 L 320 360" />
        </g>

        {/* The animated route */}
        <motion.path
          d="M 80 380 Q 140 320 200 280 T 320 160"
          stroke="#3b9eff"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={reduce ? undefined : { pathLength }}
          initial={reduce ? undefined : { pathLength: 0 }}
        />

        {/* Origin — pulsing "you are here" */}
        <g>
          <circle cx="80" cy="380" r="14" fill="#3b9eff" fillOpacity="0.2">
            <animate
              attributeName="r"
              values="12;18;12"
              dur="2.4s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="fill-opacity"
              values="0.25;0.05;0.25"
              dur="2.4s"
              repeatCount="indefinite"
            />
          </circle>
          <circle
            cx="80"
            cy="380"
            r="6"
            fill="#5cb0ff"
            stroke="#0a0a0c"
            strokeWidth="2.5"
          />
        </g>

        {/* Destination */}
        <g>
          <circle cx="320" cy="160" r="13" fill="#3b9eff" fillOpacity="0.18" />
          <circle
            cx="320"
            cy="160"
            r="8"
            fill="#3b9eff"
            stroke="#0a0a0c"
            strokeWidth="2.5"
          />
          <circle cx="320" cy="160" r="3" fill="#0a0a0c" />
        </g>

        <MarkerDot cx={140} cy={120} color="#fbbf24" />
        <MarkerDot cx={260} cy={80} color="#22d3ee" />
        <MarkerDot cx={200} cy={200} color="#a78bfa" />
        <MarkerDot cx={320} cy={300} color="#34d399" />
        <MarkerDot cx={100} cy={240} color="#fb7185" />
        <MarkerDot cx={180} cy={420} color="#e4e4e7" />
      </svg>

      <div className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-accent/40 bg-bg-overlay/95 px-3 py-1.5 shadow-lg backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="grid h-5 w-5 place-items-center rounded-full bg-accent text-accent-fg">
            <Route className="h-3 w-3" />
          </div>
          <span className="font-display text-xs font-semibold tabular text-text-primary">
            420 m · 5 min
          </span>
        </div>
      </div>

      <div className="absolute inset-x-4 bottom-4 rounded-lg border border-border-default bg-bg-overlay/90 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs">
          <Search className="h-3.5 w-3.5 text-text-muted" />
          <span className="text-text-primary">Mass Comm</span>
          <span className="ml-auto rounded border border-border-default bg-bg-elevated px-1.5 py-0.5 font-display text-[9px] tracking-wider text-text-muted">
            ⌘ K
          </span>
        </div>
      </div>
    </div>
  );
}

function MarkerDot({
  cx,
  cy,
  color,
}: {
  cx: number;
  cy: number;
  color: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="10" fill={color} fillOpacity="0.18" />
      <circle
        cx={cx}
        cy={cy}
        r="6"
        fill={color}
        stroke="#0a0a0c"
        strokeWidth="2"
      />
      <circle cx={cx} cy={cy} r="2.5" fill="#0a0a0c" />
    </g>
  );
}
