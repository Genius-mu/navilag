"use client";
import CalendarSubscribe from "@/components/timetable/CalendarSubscribe";

/**
 * NaviLag — Timetable
 *
 * Client page: everything here is per-user data behind RLS, so there's
 * nothing meaningful to server-render.
 *
 * Three states:
 *   - Signed out → sign-in prompt with a ?next= back to here
 *   - Signed in, no classes → empty state that leads with the form
 *   - Signed in, has classes → next-class card + week view + add form
 */

import Link from "next/link";
import {
  CalendarDays,
  LogIn,
  Loader2,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { useAuthStatus } from "@/lib/store/useAuthStore";
import { useTimetable } from "@/lib/hooks/useTimetable";
import NextClassCard from "@/components/timetable/NextClassCard";
import WeekView from "@/components/timetable/WeekView";
import AddClassForm from "@/components/timetable/AddClassForm";

export default function TimetablePage() {
  const authStatus = useAuthStatus();
  const { entries, isLoading, error, addEntry, deleteEntry } = useTimetable();

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <BackdropGrid />
      <SiteHeader />

      <div className="mx-auto max-w-2xl px-6 pb-20 pt-6 md:px-10">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Timetable
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-4xl">
          Your week.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
          Add your classes once. NaviLag tells you what&apos;s next and where to
          find it.
        </p>

        <div className="mt-10">
          {authStatus === "loading" && <LoadingState />}
          {authStatus === "signed-out" && <SignedOutState />}
          {authStatus === "signed-in" && (
            <>
              {isLoading ? (
                <LoadingState />
              ) : (
                <div className="flex flex-col gap-6">
                  {error && (
                    <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {entries.length === 0 ? (
                    <EmptyState />
                  ) : (
                    <NextClassCard entries={entries} />
                  )}

                  <AddClassForm onAdd={addEntry} />

                  {entries.length > 0 && (
                    <div className="mt-2">
                      <WeekView entries={entries} onDelete={deleteEntry} />
                      <CalendarSubscribe />
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

// -------------------------------------------------------------------------
// States
// -------------------------------------------------------------------------

function LoadingState() {
  return (
    <div className="flex items-center justify-center rounded-lg border border-border-subtle bg-bg-elevated/30 p-10">
      <Loader2 className="h-5 w-5 animate-spin text-text-muted" />
    </div>
  );
}

function SignedOutState() {
  return (
    <div className="rounded-lg border border-border-default bg-bg-elevated/40 p-8 text-center">
      <CalendarDays className="mx-auto h-8 w-8 text-accent" />
      <h2 className="mt-4 font-display text-lg font-semibold tracking-tight text-text-primary">
        Sign in to build your timetable.
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        Your schedule syncs across devices, so it&apos;s there whether
        you&apos;re on your phone in the hostel or a laptop in the library.
      </p>
      <Link
        href="/sign-in?next=/timetable"
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
      >
        <LogIn className="h-4 w-4" />
        Sign in
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
      <CalendarDays className="mx-auto h-8 w-8 text-text-muted" />
      <h2 className="mt-4 font-display text-sm font-semibold text-text-secondary">
        No classes yet.
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-text-muted">
        Add your first one below. If you type a venue that&apos;s on the campus
        map, NaviLag will link it so you can get directions in one tap.
      </p>
      <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-text-muted">
        <MapPin className="h-3 w-3 text-accent" />
        Try &ldquo;Faculty of Science&rdquo; or &ldquo;Main Library&rdquo;
      </div>
    </div>
  );
}

function BackdropGrid() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "56px 56px",
        maskImage:
          "radial-gradient(ellipse 70% 35% at 50% 0%, black 30%, transparent 75%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 35% at 50% 0%, black 30%, transparent 75%)",
      }}
    />
  );
}
