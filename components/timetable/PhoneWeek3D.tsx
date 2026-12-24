/**
 * NaviLag — PhoneWeek3D
 *
 * Hero visual for the Timetable page: a tilted 3D phone showing the
 * "next class" card with its countdown and venue, a slice of the week,
 * and floating tags for directions and calendar sync. Pure CSS 3D.
 */

import { CalendarCheck, Clock, MapPin, Navigation } from "lucide-react";
import PointerTilt from "@/components/motion/PointerTilt";

const WEEK: [string, string, string, string][] = [
  ["Mon", "8:00", "MTH 103", "#b3fffc"],
  ["Mon", "12:00", "GST 102", "#4c4c47"],
  ["Tue", "10:00", "PHY 104", "#f2ff49"],
];

export default function PhoneWeek3D() {
  return (
    <PointerTilt className="relative mx-auto aspect-[5/4] w-full max-w-[520px] select-none">
      <div aria-hidden className="pw3d absolute inset-0">
        <div className="pw3d__glow" />
        <div className="pw3d__phone">
          <div className="pw3d__notch" />
          <div className="px-4 pt-7">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94948a]">Next class</div>
            <div className="mt-2 rounded-2xl bg-[#f2ff49] p-3.5 text-[#171712] shadow-[0_3px_0_#8a9418]">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold">CHM 102</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#171712] px-2 py-0.5 text-[10px] font-bold text-[#f2ff49]">
                  <Clock className="h-3 w-3" /> in 25m
                </span>
              </div>
              <div className="mt-1 text-[11px] font-medium opacity-80">General Chemistry II · 10:00</div>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#171712]/10 px-2 py-1 text-[11px] font-semibold">
                <MapPin className="h-3 w-3" /> Faculty of Science
              </div>
            </div>
            <div className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94948a]">This week</div>
            <div className="mt-2 space-y-1.5">
              {WEEK.map(([d, t, c, tone]) => (
                <div key={d + t} className="flex items-center gap-2.5 rounded-xl bg-[#2d2d2a] px-2.5 py-2">
                  <span className="h-6 w-1 rounded-full" style={{ background: tone }} />
                  <span className="w-8 text-[10px] font-semibold text-[#94948a]">{d}</span>
                  <span className="text-[11px] font-semibold text-[#f6f6ef]">{c}</span>
                  <span className="ml-auto text-[10px] text-[#94948a]">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <span className="ps3d__tag pw3d__tag--a">
          <Navigation className="h-3.5 w-3.5 text-accent" /> Walk to the venue
        </span>
        <span className="ps3d__tag pw3d__tag--b">
          <CalendarCheck className="h-3.5 w-3.5 text-aqua" /> Syncs to your calendar
        </span>
      </div>
    </PointerTilt>
  );
}
