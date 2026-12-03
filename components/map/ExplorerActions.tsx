"use client";

/**
 * NaviLag — Explorer actions inside the location panel
 *
 *  - "Check in" when you're physically there → discovered + XP
 *  - "Pin looks off?" → sends your GPS fix as a correction report.
 *    Reports land in Supabase `pin_reports`; once a few agree, the
 *    coordinates in locations.ts get updated. This is how the map gets
 *    more accurate every week of the semester.
 */

import { useEffect, useState } from "react";
import { Check, Loader2, MapPinned, Sparkles } from "lucide-react";

import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { useExplorerStore, XP_PER_PLACE } from "@/lib/store/useExplorerStore";
import { useMapStore } from "@/lib/store/useMapStore";
import { haversineDistance, formatDistance } from "@/lib/utils/distance";
import { createClient } from "@/lib/supabase/client";
import type { Location } from "@/lib/data/types";
import FeedbackButton from "@/components/feedback/FeedbackButton";

const CHECKIN_RADIUS_M = 120;
const REPORT_RADIUS_M = 400;
const MAX_ACCURACY_M = 60;

type Intent = "checkin" | "report" | null;

export default function ExplorerActions({ location }: { location: Location }) {
  const geo = useGeolocation();
  const visitedAt = useExplorerStore((s) => s.visited[location.id]);
  const checkIn = useExplorerStore((s) => s.checkIn);

  const [intent, setIntent] = useState<Intent>(null);
  const [note, setNote] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);

  // Reset feedback when switching places
  useEffect(() => {
    setNote(null);
    setIntent(null);
  }, [location.id]);

  // Act once a fresh fix arrives
  useEffect(() => {
    if (!intent || !geo.position) return;
    const d = haversineDistance(geo.position, location.coords);
    const acc = geo.accuracy ?? 999;

    if (intent === "checkin") {
      if (d <= CHECKIN_RADIUS_M + Math.min(acc, 50)) {
        checkIn(location.id);
        setNote({ tone: "ok", text: `Discovered! +${XP_PER_PLACE} XP` });
      } else {
        setNote({ tone: "warn", text: `You're ${formatDistance(d)} away — get closer to check in.` });
      }
      setIntent(null);
      return;
    }

    if (intent === "report") {
      setIntent(null);
      if (acc > MAX_ACCURACY_M) {
        setNote({ tone: "warn", text: `GPS is fuzzy (±${Math.round(acc)} m). Step outside and try again.` });
        return;
      }
      if (d > REPORT_RADIUS_M) {
        setNote({ tone: "warn", text: "Stand at the building's entrance, then tap again." });
        return;
      }
      const pos = geo.position;
      createClient()
        .from("pin_reports")
        .insert({
          location_id: location.id,
          lat: pos.lat,
          lng: pos.lng,
          accuracy_m: Math.round(acc),
        })
        .then(({ error }) =>
          setNote(
            error
              ? { tone: "warn", text: "Couldn't send right now — try again later." }
              : { tone: "ok", text: "Thanks! Your fix helps every fresher." },
          ),
        );
    }
  }, [intent, geo.position, geo.accuracy, location.id, location.coords, checkIn]);

  useEffect(() => {
    if (!intent || !geo.error) return;
    // Fresh fix failed (common indoors / on laptops). If the map already
    // has a recent position, use it for check-ins rather than giving up.
    const known = useMapStore.getState().userPosition;
    if (intent === "checkin" && known) {
      const d = haversineDistance(known, location.coords);
      if (d <= CHECKIN_RADIUS_M) {
        checkIn(location.id);
        setNote({ tone: "ok", text: `Discovered! +${XP_PER_PLACE} XP` });
      } else {
        setNote({ tone: "warn", text: `You're ${formatDistance(d)} away — get closer to check in.` });
      }
    } else {
      setNote({ tone: "warn", text: geo.error.message });
    }
    setIntent(null);
  }, [intent, geo.error, location.id, location.coords, checkIn]);

  const start = (which: Exclude<Intent, null>) => {
    setNote(null);
    setIntent(which);
    geo.request(); // always take a fresh fix
  };

  const busy = intent !== null && geo.isLoading;

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex gap-2">
        {visitedAt ? (
          <div className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
            <Check className="h-3.5 w-3.5" /> Discovered
          </div>
        ) : (
          <button
            type="button"
            onClick={() => start("checkin")}
            disabled={busy}
            className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-warning/40 bg-bg-elevated px-3 py-2 text-xs font-medium text-warning transition-colors hover:bg-warning/10 disabled:opacity-60"
          >
            {busy && intent === "checkin" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 transition-transform group-hover:rotate-12" />
            )}
            I&apos;m here · +{XP_PER_PLACE} XP
          </button>
        )}

        <button
          type="button"
          onClick={() => start("report")}
          disabled={busy}
          title="Standing here and the pin is in the wrong spot? Send a fix."
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border-default bg-bg-elevated px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-60"
        >
          {busy && intent === "report" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <MapPinned className="h-3.5 w-3.5" />
          )}
          Pin off?
        </button>
      </div>

      {note && (
        <p className={`text-[11px] ${note.tone === "ok" ? "text-success" : "text-warning"}`}>{note.text}</p>
      )}

      <FeedbackButton variant="link" label="Something wrong here? Tell us" className="self-start" />
    </div>
  );
}
