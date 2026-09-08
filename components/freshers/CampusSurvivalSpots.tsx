"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Coffee,
  Printer,
  Bus,
  Stethoscope,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { getLocationById } from "@/lib/data/locations";

type SpotTab = "food" | "print" | "shuttle" | "health";

export default function CampusSurvivalSpots() {
  const [activeTab, setActiveTab] = useState<SpotTab>("food");

  const spotData: Record<
    SpotTab,
    {
      label: string;
      icon: typeof Coffee;
      description: string;
      locationIds: string[];
    }
  > = {
    food: {
      label: "Food & Chill",
      icon: Coffee,
      description: "Quick meals, snacks, pastries, and shaded vendor spots near key hubs.",
      locationIds: [
        "new-hall-buttery",
        "arts-car-park-vendors",
        "senate-cafeteria",
        "main-cafeteria",
      ],
    },
    print: {
      label: "Document Prep & Printing",
      icon: Printer,
      description: "Fast photocopy, document printing, scanning, and screening file prep.",
      locationIds: ["dli-print-hub", "edu-print-hub", "new-hall-print-hub"],
    },
    shuttle: {
      label: "Cab & Shuttle Drops",
      icon: Bus,
      description: "Where campus taxis and shuttles drop off students right at key gates.",
      locationIds: [
        "main-gate-shuttle-park",
        "new-hall-cab-drop",
        "education-cab-park",
      ],
    },
    health: {
      label: "Health & Safety",
      icon: Stethoscope,
      description: "24/7 medical emergency, clinic clearance, and sick bay access.",
      locationIds: ["health-centre"],
    },
  };

  const current = spotData[activeTab];
  const locations = current.locationIds
    .map((id) => getLocationById(id))
    .filter((loc): loc is NonNullable<typeof loc> => Boolean(loc));

  return (
    <div className="rounded-xl border border-border-default bg-bg-elevated/40 p-6 md:p-8 backdrop-blur-sm">
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
          Campus Survival Pins
        </h3>
        <p className="text-sm text-text-secondary">
          Practical spots every fresher needs for food, quick document photocopies, and cab drops.
        </p>
      </div>

      {/* Tab bar */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-border-subtle pb-4">
        {(Object.keys(spotData) as SpotTab[]).map((tabKey) => {
          const tab = spotData[tabKey];
          const Icon = tab.icon;
          const isActive = activeTab === tabKey;

          return (
            <button
              key={tabKey}
              onClick={() => setActiveTab(tabKey)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-accent text-accent-fg shadow-sm"
                  : "border border-border-subtle bg-bg-surface/50 text-text-secondary hover:border-border-default hover:bg-bg-surface hover:text-text-primary"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Info */}
      <div className="mt-4">
        <p className="text-xs text-text-muted">{current.description}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {locations.map((loc) => (
            <Link
              key={loc.id}
              href={`/location/${loc.id}`}
              className="group flex items-start gap-3 rounded-lg border border-border-subtle bg-bg-surface/70 p-4 transition-colors hover:border-border-default hover:bg-bg-surface"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-subtle bg-accent/10 text-accent">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="truncate text-sm font-semibold text-text-primary group-hover:text-accent">
                    {loc.name}
                  </h4>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                  {loc.shortDescription}
                </p>

                {loc.tags && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {loc.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-muted"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
