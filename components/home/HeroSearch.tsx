"use client";

/**
 * NaviLag — HeroSearch
 *
 * The home page's main action: type where you're going, pick a place,
 * land on the map with it selected (and directions one tap away).
 *
 * The place list is passed in from the server as a slim array (id, name,
 * aliases, category label/colour) so this component doesn't pull the
 * full location dataset into the browser.
 */

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search } from "lucide-react";

export type SearchPlace = {
  id: string;
  name: string;
  aliases: string[];
  kind: string;
  colorVar: string;
};

const POPULAR = ["senate-building", "main-library", "jaja-hall", "faculty-of-science", "main-cafeteria"];

function score(p: SearchPlace, q: string) {
  const name = p.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.split(/\s+/).some((w) => w.startsWith(q))) return 1;
  if (p.aliases.some((a) => a.startsWith(q))) return 2;
  if (name.includes(q)) return 3;
  if (p.aliases.some((a) => a.includes(q))) return 4;
  return -1;
}

export default function HeroSearch({ places }: { places: SearchPlace[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) {
      return POPULAR.map((id) => places.find((p) => p.id === id)).filter(Boolean) as SearchPlace[];
    }
    return places
      .map((p) => ({ p, s: score(p, query) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => a.s - b.s || a.p.name.length - b.p.name.length)
      .slice(0, 6)
      .map((x) => x.p);
  }, [q, places]);

  const go = (p?: SearchPlace) => {
    if (p) router.push(`/map?id=${p.id}`);
    else router.push(`/map${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };

  return (
    <div
      ref={boxRef}
      className="relative w-full max-w-xl"
      onBlur={(e) => {
        if (!boxRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(results[active]);
        }}
        className="group flex items-center gap-3 rounded-2xl border border-border-default bg-bg-elevated px-4 py-3 shadow-[0_18px_50px_-24px_rgba(242,255,73,0.55)] transition-colors focus-within:border-accent/70"
      >
        <Search className="h-5 w-5 shrink-0 text-text-muted group-focus-within:text-accent" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder="Where to? Try “Jaja”"
          aria-label="Search UNILAG places"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="hero-search-results"
          className="min-w-0 flex-1 bg-transparent text-base text-text-primary outline-none placeholder:text-text-muted md:text-lg"
          autoComplete="off"
          enterKeyHint="go"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
        >
          Go
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </form>

      {open && results.length > 0 && (
        <ul
          id="hero-search-results"
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-border-default bg-bg-elevated p-1.5 shadow-2xl"
        >
          {!q.trim() && (
            <li className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-text-muted">Popular</li>
          )}
          {results.map((p, i) => (
            <li key={p.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(p)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  i === active ? "bg-white/[0.06]" : ""
                }`}
              >
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: `color-mix(in srgb, var(${p.colorVar}) 18%, transparent)` }}
                >
                  <MapPin className="h-4 w-4" style={{ color: `var(${p.colorVar})` }} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-text-primary">{p.name}</span>
                  <span className="block text-xs text-text-muted">{p.kind}</span>
                </span>
                <span className="text-xs font-medium text-accent">Directions →</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
