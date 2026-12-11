"use client";

/**
 * NaviLag — DeferredExtras
 *
 * The first-visit walkthrough and the Explorer boot (XP toasts, streaks)
 * pull in the animation library and the full location list. Nobody needs
 * them before the page is on screen, so they load once the browser is
 * idle instead of being part of every page's first download.
 */

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Walkthrough = dynamic(() => import("@/components/onboarding/Walkthrough"), { ssr: false });
const ExplorerBoot = dynamic(() => import("@/components/explorer/ExplorerBoot"), { ssr: false });

export default function DeferredExtras() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const go = () => setReady(true);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(go, { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(go, 1200);
    return () => clearTimeout(t);
  }, []);

  if (!ready) return null;
  return (
    <>
      <ExplorerBoot />
      <Walkthrough />
    </>
  );
}
