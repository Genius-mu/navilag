"use client";

/**
 * NaviLag — Calendar subscription panel
 *
 * Gets (or lazily creates) the user's feed token and presents the
 * subscribe URL. Collapsed by default so it doesn't compete with the
 * week view — this is a once-a-semester action, not a daily one.
 *
 * Rotating the token invalidates the old URL, which is the escape hatch
 * if someone accidentally shares theirs.
 */

import { useEffect, useState } from "react";
import {
  CalendarPlus,
  Copy,
  Check,
  Loader2,
  RefreshCw,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/store/useAuthStore";

export default function CalendarSubscribe() {
  const supabase = createClient();
  const user = useUser();

  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  // Fetch existing token, or create one on first visit
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;

    (async () => {
      const { data: existing } = await supabase
        .from("timetable_feeds")
        .select("token")
        .eq("user_id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (existing?.token) {
        setToken(existing.token);
        setIsLoading(false);
        return;
      }

      const { data: created, error: insertErr } = await supabase
        .from("timetable_feeds")
        .insert({ user_id: user.id })
        .select("token")
        .single();

      if (cancelled) return;
      if (insertErr || !created) {
        setError("Couldn't set up your calendar link.");
      } else {
        setToken(created.token);
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  const httpsUrl =
    token && typeof window !== "undefined"
      ? `${window.location.origin}/api/timetable/${token}`
      : "";
  const webcalUrl = httpsUrl.replace(/^https?:\/\//, "webcal://");

  const handleCopy = async () => {
    if (!httpsUrl) return;
    try {
      await navigator.clipboard.writeText(httpsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy — select the link and copy it manually.");
    }
  };

  const handleRotate = async () => {
    if (!user) return;
    if (
      !confirm(
        "Generate a new link? Any calendar already subscribed will stop updating.",
      )
    )
      return;

    setIsRotating(true);
    const { data, error: rotateErr } = await supabase
      .from("timetable_feeds")
      .update({ token: crypto.randomUUID() })
      .eq("user_id", user.id)
      .select("token")
      .single();
    setIsRotating(false);

    if (rotateErr || !data) {
      setError("Couldn't regenerate the link.");
      return;
    }
    setToken(data.token);
    setError(null);
  };

  if (!user || isLoading) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-bg-elevated/40">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-bg-hover"
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-accent/40 bg-accent/10 text-accent">
          <CalendarPlus className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-text-primary">
            Get reminders on your phone
          </div>
          <div className="mt-0.5 text-[11px] text-text-muted">
            Add these classes to your phone&apos;s calendar
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-border-subtle p-4">
          <p className="text-xs leading-relaxed text-text-secondary">
            Subscribe once and your classes show up in Google Calendar, Apple
            Calendar or Outlook — with a reminder 30 minutes before each one.
            Add or remove a class here and your calendar catches up on its own.
          </p>

          {/* The link */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={httpsUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 rounded-md border border-border-default bg-bg-base px-3 py-2 text-[11px] text-text-secondary focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy link
                </>
              )}
            </button>
          </div>

          {/* One-tap on mobile */}
          <a
            href={webcalUrl}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent transition-colors hover:text-accent-hover"
          >
            <CalendarPlus className="h-3 w-3" />
            Or tap to add on this device
          </a>

          {/* Instructions */}
          <div className="mt-4 flex flex-col gap-3 border-t border-border-subtle pt-4">
            <Instruction
              app="Google Calendar"
              steps="calendar.google.com → Other calendars → + → From URL → paste"
            />
            <Instruction
              app="iPhone"
              steps="Settings → Apps → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar → paste"
            />
            <Instruction
              app="Outlook"
              steps="Add calendar → Subscribe from web → paste"
            />
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-text-muted">
            Google can take a few hours to pick up changes — that&apos;s its
            polling schedule, not something we control. Keep the link private;
            anyone with it can see your timetable.
          </p>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRotate}
            disabled={isRotating}
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-text-muted underline-offset-2 transition-colors hover:text-text-secondary hover:underline disabled:opacity-50"
          >
            {isRotating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            Generate a new link
          </button>
        </div>
      )}
    </div>
  );
}

function Instruction({ app, steps }: { app: string; steps: string }) {
  return (
    <div>
      <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
        {app}
      </div>
      <div className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">
        {steps}
      </div>
    </div>
  );
}
