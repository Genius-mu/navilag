/**
 * NaviLag — PaperStack3D
 *
 * Hero visual for the Past papers page: a fanned 3D stack of exam papers
 * (real course codes) with the top one marked, plus floating tags for
 * what you get. Pure CSS 3D; leans toward the pointer via PointerTilt.
 */

import { CheckCircle2, FileText, Layers, Sparkles } from "lucide-react";
import PointerTilt from "@/components/motion/PointerTilt";

const SHEETS = [
  { code: "GST 102", session: "2024/2025", tone: "#4c4c47" },
  { code: "MTH 103", session: "2024/2025", tone: "#4c4c47" },
  { code: "CHM 102", session: "2025/2026", tone: "#b3fffc" },
  { code: "PHY 104", session: "2024/2025", tone: "#f2ff49" },
];

export default function PaperStack3D({ papers, courses }: { papers: number; courses: number }) {
  return (
    <PointerTilt className="relative mx-auto aspect-[5/4] w-full max-w-[520px] select-none" >
      <div aria-hidden className="ps3d absolute inset-0">
        <div className="ps3d__glow" />
        <div className="ps3d__stack">
          {SHEETS.map((s, i) => (
            <div key={s.code} className="ps3d__sheet" style={{ "--i": i } as React.CSSProperties}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8c8c82]">University of Lagos</span>
                <span className="rounded px-1.5 py-0.5 text-[9px] font-bold" style={{ background: s.tone, color: s.tone === "#4c4c47" ? "#f6f6ef" : "#171712" }}>
                  {s.session}
                </span>
              </div>
              <div className="mt-2 font-display text-xl font-bold tracking-tight text-[#20201d]">{s.code}</div>
              <div className="mt-0.5 text-[10px] font-medium text-[#6f6f66]">Test questions · Rain semester</div>
              <div className="mt-3 space-y-2">
                {[92, 78, 85, 64, 88, 71].map((w, k) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-[#8c8c82]">{k + 1}.</span>
                    <span className="h-[5px] rounded-full bg-[#d9d9cf]" style={{ width: `${w}%` }} />
                  </div>
                ))}
              </div>
              {i === SHEETS.length - 1 && (
                <span className="ps3d__mark">
                  <CheckCircle2 className="h-4 w-4" /> Practised
                </span>
              )}
            </div>
          ))}
        </div>

        <span className="ps3d__tag ps3d__tag--a">
          <FileText className="h-3.5 w-3.5 text-accent" /> {papers} papers
        </span>
        <span className="ps3d__tag ps3d__tag--b">
          <Layers className="h-3.5 w-3.5 text-aqua" /> {courses} courses
        </span>
        <span className="ps3d__tag ps3d__tag--c">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> Free
        </span>
      </div>
    </PointerTilt>
  );
}
