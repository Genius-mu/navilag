"use client";

/**
 * NaviLag — Site Header
 *
 * A premium "hanging" bar: centred (not full width), flush with the top
 * edge of the screen with rounded bottom corners, dark glass with a thin
 * accent glow along its lower edge. It stays fixed while you scroll and
 * gains a soft shadow once the page moves underneath it.
 *
 * Fixed (not sticky) because several pages clip overflow on <main>,
 * which breaks sticky positioning; a spacer keeps the layout height.
 *
 * Desktop shows Past papers / Timetable / Freshers / Map with an active
 * pill for the current page. Mobile keeps logo + feedback + account
 * (the bottom nav carries the page links there).
 *
 * The user dropdown shows admin links for admin users only, determined
 * client-side via useIsAdmin(). Route access is still gated server-side
 * by app/admin/layout.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  LogIn,
  Map as MapIcon,
  LogOut,
  Star,
  ChevronDown,
  FileText,
  Shield,
  CalendarDays,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase/lazy";
import { useAuthStatus, useUser } from "@/lib/store/useAuthStore";
import { useIsAdmin } from "@/lib/hooks/useIsAdmin";
import FeedbackButton from "@/components/feedback/FeedbackButton";

const LINKS = [
  { href: "/pyq", label: "Past papers" },
  { href: "/timetable", label: "Timetable" },
  { href: "/freshers", label: "Freshers" },
  { href: "/map", label: "Map" },
];

export default function SiteHeader() {
  const status = useAuthStatus();
  const user = useUser();
  const pathname = usePathname() ?? "/";
  const barRef = useRef<HTMLDivElement>(null);

  // Toggle the "scrolled" look without re-rendering React on every scroll.
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    let on = false;
    const onScroll = () => {
      const next = window.scrollY > 8;
      if (next !== on) {
        on = next;
        el.dataset.scrolled = next ? "1" : "0";
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* keeps page content below the fixed bar */}
      <div aria-hidden className="h-[64px] md:h-[72px]" />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 md:px-8">
        <div
          ref={barRef}
          data-scrolled="0"
          className="nv-header pointer-events-auto relative flex h-[58px] w-full max-w-5xl items-center justify-between gap-3 rounded-b-2xl pl-3 pr-2 md:h-[62px] md:rounded-b-[22px] md:pl-4 md:pr-2.5"
        >
          <span aria-hidden className="nv-fillet nv-fillet--l" />
          <span aria-hidden className="nv-fillet nv-fillet--r" />
          <Link href="/" className="group flex items-center gap-2.5" aria-label="NaviLag home">
            <span className="nv-logo relative grid h-8 w-8 place-items-center rounded-[10px]">
              <MapPin className="h-[17px] w-[17px] text-accent-fg" strokeWidth={2.5} />
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight text-text-primary">
              NaviLag
            </span>
          </Link>

          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-white/[0.06] bg-white/[0.03] p-1">
              {LINKS.map((l) => {
                const active = pathname === l.href || pathname.startsWith(l.href + "/");
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative block rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                        active
                          ? "bg-white/[0.09] text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                          : "text-text-secondary hover:bg-white/[0.05] hover:text-text-primary"
                      }`}
                    >
                      {l.label}
                      {active && (
                        <span className="absolute -bottom-[5px] left-1/2 h-[3px] w-3 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <FeedbackButton className="rounded-full" />
            {status === "loading" && <AuthSkeleton />}
            {status === "signed-out" && <SignedOutActions />}
            {status === "signed-in" && user && <UserMenu email={user.email ?? ""} />}
          </div>
        </div>
      </header>
    </>
  );
}

function SignedOutActions() {
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href="/sign-in"
        className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full text-sm font-medium text-text-secondary transition-colors hover:bg-white/[0.06] hover:text-text-primary sm:w-auto sm:px-3.5"
        aria-label="Sign in"
      >
        <LogIn className="h-4 w-4 sm:hidden" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>

      <Link
        href="/sign-up"
        className="btn-3d inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-semibold"
      >
        Sign up
      </Link>
    </div>
  );
}

function UserMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isAdmin } = useIsAdmin();

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    const supabase = await getSupabase();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const initial = email.charAt(0).toUpperCase() || "?";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] pl-1 pr-1 transition-colors hover:bg-white/[0.08] sm:pr-2.5"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        <span className="nv-logo grid h-7 w-7 place-items-center rounded-full font-display text-xs font-semibold text-accent-fg">
          {initial}
        </span>
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-text-secondary transition-transform sm:inline-block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121317] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]"
        >
          <div className="border-b border-border-subtle px-3 py-2.5">
            <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
              Signed in as
            </div>
            <div className="mt-0.5 truncate text-sm text-text-primary">
              {email}
            </div>
          </div>

          <div className="p-1">
            {isAdmin && (
              <>
                <MenuItem
                  href="/admin/pyq"
                  icon={<Shield className="h-4 w-4" />}
                  label="Admin · Papers & notes"
                />
                <a
                  href="/map?calibrate=1"
                  className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary"
                >
                  <MapIcon className="h-4 w-4" />
                  Admin · Fix map pins
                </a>
                <div className="my-1 h-px bg-border-subtle" />
              </>
            )}
            <MenuItem
              href="/map"
              icon={<MapIcon className="h-4 w-4" />}
              label="Open map"
            />
            <MenuItem
              href="/pyq"
              icon={<FileText className="h-4 w-4" />}
              label="Past papers"
            />
            <MenuItem
              href="/map?filter=favorites"
              icon={<Star className="h-4 w-4" />}
              label="Your favourites"
            />
            <MenuItem
              href="/timetable"
              icon={<CalendarDays className="h-4 w-4" />}
              label="Your timetable"
            />
          </div>

          <div className="border-t border-border-subtle p-1">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-text-secondary transition-colors hover:bg-bg-hover hover:text-danger disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-text-primary transition-colors hover:bg-bg-hover"
    >
      <span className="text-text-secondary">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}

function AuthSkeleton() {
  return (
    <div className="h-9 w-24 animate-pulse rounded-full bg-white/[0.05]" />
  );
}
