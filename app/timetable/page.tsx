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
  Loader2,
  AlertTriangle,
  MapPin,
  Plus,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import PhoneWeek3D from "@/components/timetable/PhoneWeek3D";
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

      {/* HERO */}
      <section className="relative z-10 px-5 pt-6 pb-10 md:px-10 md:pt-12 md:pb-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="hero-in inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/70 px-3 py-1 text-xs font-medium text-text-secondary">
              <CalendarDays className="h-3 w-3 text-accent" />
              Timetable · Free
            </div>

            <h1 className="hero-in mt-5 font-display text-[2.7rem] font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
              Your week,
              <br />
              <span className="text-accent">sorted.</span>
            </h1>

            <ul className="hero-in mt-7 grid max-w-md gap-2.5 text-[15px] text-text-secondary">
              <li className="flex items-center gap-2.5"><Tick /> Countdown to your next class</li>
              <li className="flex items-center gap-2.5"><Tick /> Walking directions to every venue</li>
              <li className="flex items-center gap-2.5"><Tick /> Syncs to Google or Apple Calendar</li>
            </ul>

            <div className="hero-in mt-8 flex flex-wrap items-center gap-3">
              {authStatus === "signed-in" ? (
                <a href="#your-week" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-[15px]">
                  <Plus className="h-4 w-4" />
                  Add your classes
                </a>
              ) : (
                <>
                  <Link href="/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-[15px]">
                    Set up my timetable
                  </Link>
                  <Link href="/sign-in?next=/timetable" className="btn-3d-dark inline-flex items-center rounded-xl px-5 py-3.5 text-[15px] font-semibold">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <PhoneWeek3D />
          </div>
        </div>
      </section>

      <div id="your-week" className="relative z-10 mx-auto max-w-2xl scroll-mt-20 px-6 pb-20 md:px-10">
        <div>
          {authStatus === "loading" && <LoadingState />}
          {/* signed-out visitors get their call to action in the hero */}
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

function Tick() {
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent/15 text-accent">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
    </span>
  );
}
