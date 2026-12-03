/**
 * NaviLag — feedback chat (powered by SAIM)
 *
 * The SAIM widget is loaded lazily the first time someone taps
 * "Feedback", so freshers on mobile data don't pay for it up front.
 * It runs in SAIM's "support" mode: it answers how-to questions about
 * NaviLag and collects bug reports and ideas. Every conversation shows
 * up in the SAIM dashboard → Conversations.
 */

const BUSINESS_ID =
  process.env.NEXT_PUBLIC_SAIM_BUSINESS_ID || "216f824e-f796-4210-a30e-e86c97eec600";
const BASE_URL = (process.env.NEXT_PUBLIC_SAIM_URL || "https://sales-agent-jet.vercel.app").replace(/\/+$/, "");

type SaimApi = { open: () => void; close: () => void; toggle: () => void; isOpen: () => boolean };

declare global {
  interface Window {
    Saim?: SaimApi;
    SaimConfig?: Record<string, unknown>;
  }
}

let loading: Promise<void> | null = null;

function load(): Promise<void> {
  if (window.Saim) return Promise.resolve();
  if (loading) return loading;

  window.SaimConfig = {
    businessId: BUSINESS_ID,
    baseUrl: BASE_URL,
    mode: "support",
    hideLauncher: true,
    greeting: "Hey 👋 Found a bug, a wrong pin, or have an idea? Tell me — the NaviLag team reads every message.",
    subtitle: "Feedback & help",
  };

  loading = new Promise<void>((resolve, reject) => {
    const done = () => resolve();
    window.addEventListener("saim:ready", done, { once: true });
    const s = document.createElement("script");
    s.src = `${BASE_URL}/widget.js`;
    s.async = true;
    // Older widget builds don't fire saim:ready — resolve on load too.
    s.onload = () => setTimeout(done, 50);
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error("Couldn't load the feedback chat."));
    };
    document.body.appendChild(s);
  });
  return loading;
}

/** Open the feedback chat. Safe to call from any click handler. */
export async function openFeedback(): Promise<boolean> {
  try {
    await load();
    if (window.Saim) {
      window.Saim.open();
    } else {
      // Older widget build without the JS API: press its own launcher.
      const btn = document.getElementById("sa-launcher");
      setTimeout(() => btn?.click(), 0);
    }
    return true;
  } catch {
    return false;
  }
}
