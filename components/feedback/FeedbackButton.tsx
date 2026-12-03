"use client";

/**
 * Opens the SAIM-powered feedback chat. `variant="header"` is the compact
 * icon/label used in SiteHeader; `variant="link"` is inline text.
 */

import { useState } from "react";
import { Loader2, MessageCircleHeart } from "lucide-react";
import { openFeedback } from "@/lib/feedback/saim";

export default function FeedbackButton({
  variant = "header",
  label = "Feedback",
  className = "",
}: {
  variant?: "header" | "link";
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const onClick = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await openFeedback();
    setBusy(false);
    if (!ok) setFailed(true);
  };

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline ${className}`}
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageCircleHeart className="h-3.5 w-3.5" />}
        {failed ? "Offline — try again" : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Send feedback"
      title={failed ? "Couldn't load — check your connection" : "Send feedback"}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-2.5 text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary ${className}`}
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <MessageCircleHeart className={`h-4 w-4 ${failed ? "text-danger" : "text-accent"}`} />
      )}
      <span className="hidden text-sm lg:inline">{label}</span>
    </button>
  );
}
