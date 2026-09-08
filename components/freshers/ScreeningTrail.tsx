"use client";

/**
 * NaviLag — Fresher Screening & Registration Trail Component
 *
 * Interactive timeline card walking freshers through the 3 major hubs
 * they must visit for biometric captures, toxicology tests, and clearance.
 */

import Link from "next/link";
import {
  FileCheck2,
  Fingerprint,
  TestTube2,
  MapPin,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function ScreeningTrail() {
  const steps = [
    {
      num: "01",
      title: "Biometric Capture & Portal Verification",
      locationName: "Adetokunbo Babatunde Sofoluwe CITS Centre",
      locationId: "sofoluwe-cits",
      icon: Fingerprint,
      badge: "Step 1: Biometrics",
      description:
        "Where freshers capture biometric data, set up student portal credentials, and verify JAMB / O'Level uploads.",
      tips: ["Bring printout of your admission letter and screening schedule."],
    },
    {
      num: "02",
      title: "Toxicology Test & Document Verification",
      locationName: "Jelili Omotola Multipurpose Hall",
      locationId: "jelili-omotola-hall",
      icon: TestTube2,
      badge: "Step 2: Medical & Documents",
      description:
        "Central screening hall for compulsory blood/toxicology tests, physical certificate verification, and clearance sign-off.",
      tips: ["Arrive early in the morning to beat the queue for blood samples."],
    },
    {
      num: "03",
      title: "Final File Submission & Reg Clearance",
      locationName: "Distance Learning Institute (DLI) & Faculty Hub",
      locationId: "distance-learning-institute",
      icon: FileCheck2,
      badge: "Step 3: Final Clearance",
      description:
        "Submit physical green files, collect course registration forms, and receive official matriculation number clearance.",
      tips: ["Keep multiple photocopies of all clearance slips!"],
    },
  ];

  return (
    <div className="rounded-xl border border-border-default bg-bg-elevated/40 p-6 md:p-8 backdrop-blur-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fresher Survival Route</span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            Screening & Registration Trail
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Freshers spend days shuttling between these 3 locations. Here is the exact path.
          </p>
        </div>

        <Link
          href="/map?destination=sofoluwe-cits"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
        >
          <MapPin className="h-4 w-4" />
          <span>Launch Screening Route</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-8 relative space-y-6 before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-border-subtle md:before:left-6">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.locationId} className="relative flex items-start gap-4 md:gap-6">
              <div className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/40 bg-bg-surface text-accent shadow-sm md:h-12 md:w-12">
                <Icon className="h-4 w-4 md:h-5 md:w-5" />
              </div>

              <div className="min-w-0 flex-1 rounded-lg border border-border-subtle bg-bg-surface/60 p-4 transition-colors hover:border-border-default">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                    {step.badge}
                  </span>
                  <Link
                    href={`/location/${step.locationId}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-text-primary"
                  >
                    <span>View on map</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <h4 className="mt-1 font-display text-lg font-semibold text-text-primary">
                  {step.title}
                </h4>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  <span>{step.locationName}</span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-text-secondary md:text-sm">
                  {step.description}
                </p>

                <div className="mt-3 flex items-center gap-2 text-xs text-text-muted bg-bg-elevated/80 rounded-md p-2 border border-border-subtle">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{step.tips[0]}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
