"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Footprints,
  Clock,
  Sun,
  ArrowRight,
  Navigation,
  Compass,
  Sparkles,
} from "lucide-react";
import { LOCATIONS } from "@/lib/data/locations";
import {
  haversineDistance,
  formatDistance,
  estimateWalkingSeconds,
  formatDuration,
} from "@/lib/utils/distance";

export default function CampusDistanceCalculator() {
  const [originId, setOriginId] = useState("main-gate");
  const [destId, setDestId] = useState("new-hall");

  const origin = LOCATIONS.find((l) => l.id === originId) ?? LOCATIONS[0];
  const dest = LOCATIONS.find((l) => l.id === destId) ?? LOCATIONS[1];

  const distanceMeters = haversineDistance(origin.coords, dest.coords);
  const durationSeconds = estimateWalkingSeconds(distanceMeters);
  const stepsCount = Math.round(distanceMeters / 0.75);

  const getSunAdvice = (meters: number) => {
    if (meters < 300) {
      return { text: "Quick breeze walk — minimal sun exposure.", color: "text-emerald-400" };
    }
    if (meters < 800) {
      return { text: "Moderate walk (~5-10 mins). Stay on shaded footpaths.", color: "text-amber-400" };
    }
    return { text: "Akoka heat alert! 10+ mins in open sun. Consider a shuttle or water bottle.", color: "text-rose-400" };
  };

  const advice = getSunAdvice(distanceMeters);

  return (
    <div className="rounded-xl border border-border-default bg-bg-elevated/50 p-6 md:p-8 backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interactive Tool</span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            Campus Walk & Distance Estimator
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Pick any two spots to test how far your walk will actually take in the Akoka sun.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Origin Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
            From (Starting point)
          </label>
          <select
            aria-label="Starting point"
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border-default bg-bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Destination Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
            To (Destination)
          </label>
          <select
            aria-label="Destination"
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border-default bg-bg-surface px-3.5 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Result Metrics */}
      <div className="mt-6 grid grid-cols-3 gap-3 rounded-lg border border-border-subtle bg-bg-surface/70 p-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-text-muted">
            <Compass className="h-3.5 w-3.5 text-accent" />
            <span>Distance</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold text-text-primary md:text-xl">
            {formatDistance(distanceMeters)}
          </div>
        </div>

        <div className="border-x border-border-subtle text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-text-muted">
            <Clock className="h-3.5 w-3.5 text-accent" />
            <span>Est. Time</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold text-text-primary md:text-xl">
            {formatDuration(durationSeconds)}
          </div>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-text-muted">
            <Footprints className="h-3.5 w-3.5 text-accent" />
            <span>Steps</span>
          </div>
          <div className="mt-1 font-display text-lg font-bold text-text-primary md:text-xl">
            ~{stepsCount.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sun / Advice pill */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-surface/50 p-3.5 text-xs text-text-secondary">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 shrink-0 text-amber-400" />
          <span className={advice.color}>{advice.text}</span>
        </div>

        <Link
          href={`/map?destination=${destId}`}
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent hover:text-accent-hover transition-colors"
        >
          <span>Open on map</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
