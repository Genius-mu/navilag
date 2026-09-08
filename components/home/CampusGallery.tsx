"use client";

/**
 * NaviLag — Campus photo gallery
 *
 * Shows real photos of UNILAG once they exist. Until then, renders
 * honest "photo coming" placeholders rather than fake stock imagery —
 * a generic building that clearly isn't UNILAG would read as fake and
 * hurt trust more than an empty frame.
 *
 * To go live: drop images in /public/campus/ and fill PHOTOS below.
 * The placeholders disappear on their own once real entries exist.
 */

import Image from "next/image";
import { Camera } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

// When you have real photos, add them here, e.g.:
//   { src: "/campus/senate.jpg", label: "Senate Building", span: "wide" }
type Photo = { src: string; label: string; span?: "wide" | "tall" | "normal" };

const PHOTOS: Photo[] = [
  { src: "/locations/senate-building.jpg", label: "Senate Building", span: "wide" },
  { src: "/locations/faculty-of-science.jpg", label: "Faculty of Science", span: "normal" },
  { src: "/locations/main-library.jpg", label: "Main Library", span: "normal" },
];

// Placeholder frames shown until real photos land
const PLACEHOLDERS: { label: string; span: "wide" | "tall" | "normal" }[] = [
  { label: "Senate Building", span: "wide" },
  { label: "Faculty of Science", span: "normal" },
  { label: "Main Library", span: "normal" },
  { label: "Jaja Hall", span: "tall" },
  { label: "Lagoon Front", span: "normal" },
  { label: "New Hall", span: "normal" },
];

const spanClass: Record<string, string> = {
  wide: "sm:col-span-2",
  tall: "sm:row-span-2",
  normal: "",
};

export default function CampusGallery() {
  const hasPhotos = PHOTOS.length > 0;

  return (
    <section className="relative z-10 border-t border-border-subtle px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-accent" />
            <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
              The campus
            </span>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            The places you&apos;ll
            <br className="hidden md:block" /> come to know.
          </h2>
        </Reveal>

        {hasPhotos ? (
          <Stagger className="mt-10 grid auto-rows-[180px] grid-cols-1 gap-3 sm:grid-cols-3">
            {PHOTOS.map((p) => (
              <StaggerItem
                key={p.src}
                className={spanClass[p.span ?? "normal"]}
              >
                <div className="group relative h-full overflow-hidden rounded-lg border border-border-subtle">
                  <Image
                    src={p.src}
                    alt={p.label}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <span className="text-sm font-medium text-white">
                      {p.label}
                    </span>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <>
            <Stagger className="mt-10 grid auto-rows-[180px] grid-cols-1 gap-3 sm:grid-cols-3">
              {PLACEHOLDERS.map((p) => (
                <StaggerItem key={p.label} className={spanClass[p.span]}>
                  <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30">
                    <Camera className="h-5 w-5 text-text-muted" />
                    <span className="text-xs font-medium text-text-secondary">
                      {p.label}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      Photo coming
                    </span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <p className="mt-4 text-center text-xs text-text-muted">
              Real campus photos landing soon.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
