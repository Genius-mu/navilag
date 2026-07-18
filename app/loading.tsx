/**
 * NaviLag — Root Loading state
 *
 * Server component. Shown by Next.js App Router during any route
 * transition where a server component is fetching data (e.g. faculty
 * grid loading paper counts, course page loading papers).
 *
 * Deliberately minimal — appears for < 1s in typical use. A full
 * skeleton would just flash.
 */

import { MapPin } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4">
        {/* NaviLag mark with pulsing accent glow */}
        <div className="relative">
          <div className="relative grid h-11 w-11 place-items-center rounded-md bg-accent">
            <MapPin className="h-6 w-6 text-accent-fg" strokeWidth={2.5} />
          </div>
          {/* Pulsing halo */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 animate-ping rounded-md bg-accent opacity-40"
            style={{ animationDuration: "1.4s" }}
          />
        </div>

        {/* Three-dot loading indicator */}
        <div className="flex items-center gap-1.5" aria-label="Loading">
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
            style={{ animationDelay: "0ms", animationDuration: "1s" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
            style={{ animationDelay: "150ms", animationDuration: "1s" }}
          />
          <span
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
            style={{ animationDelay: "300ms", animationDuration: "1s" }}
          />
        </div>
      </div>
    </main>
  );
}
