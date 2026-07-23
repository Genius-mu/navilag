"use client";

/**
 * NaviLag — Google sign-in button
 *
 * Kicks off Supabase's OAuth flow. Google redirects back to
 * /auth/v1/callback on Supabase, which then bounces to our
 * /auth/callback route — the same one that already handles email
 * confirmation and password reset, so nothing new is needed there.
 *
 * Scopes are email/profile only. Calendar access is deliberately NOT
 * requested: it's a sensitive scope requiring Google verification, and
 * the .ics feed already covers that need without it.
 */

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function GoogleButton({
  next = "/map",
  label = "Continue with Google",
  disabled = false,
}: {
  /** Where to land after auth completes. */
  next?: string;
  label?: string;
  disabled?: boolean;
}) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setError(null);
    setIsRedirecting(true);

    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    // On success the browser navigates away, so this only runs on failure
    if (oauthError) {
      setError(oauthError.message);
      setIsRedirecting(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isRedirecting}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-border-default bg-bg-base text-sm font-medium text-text-primary transition-colors hover:bg-bg-hover disabled:opacity-60"
      >
        {isRedirecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GoogleMark />
        )}
        {isRedirecting ? "Redirecting…" : label}
      </button>

      {error && <p className="text-[11px] leading-snug text-danger">{error}</p>}
    </div>
  );
}

/** Google's four-colour G. Inline so there's no extra network request. */
function GoogleMark() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </svg>
  );
}
