/**
 * NaviLag — Root loading state
 *
 * Server component, CSS-only animation (no JS needed to paint it).
 * A pin hovers over a tilted campus grid while a walking route draws
 * towards it, with a slim progress bar along the top of the screen.
 * It fades in after a short delay so fast navigations never flash it.
 */

import { MapPin } from "lucide-react";

export default function Loading() {
  return (
    <main className="nv-loader" role="status" aria-live="polite">
      <div className="nv-loader__bar" aria-hidden />

      <div className="nv-loader__scene" aria-hidden>
        <div className="nv-loader__ground">
          <svg className="nv-loader__route" viewBox="0 0 200 200">
            <path d="M18 182 L18 128 Q18 112 34 112 L86 112 Q100 112 100 98 L100 100" />
          </svg>
          <span className="nv-loader__ring" />
          <span className="nv-loader__ring nv-loader__ring--2" />
          <span className="nv-loader__dot" />
        </div>
        <span className="nv-loader__shadow" />
        <div className="nv-loader__pin">
          <MapPin className="h-7 w-7" strokeWidth={2.5} />
        </div>
      </div>

      <div className="nv-loader__text">
        <span className="nv-loader__brand">NaviLag</span>
        <span className="nv-loader__status">
          <span>Finding your way</span>
          <span>Loading campus</span>
          <span>Almost there</span>
        </span>
      </div>
      <span className="sr-only">Loading</span>
    </main>
  );
}
