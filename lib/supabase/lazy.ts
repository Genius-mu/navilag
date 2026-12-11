/**
 * NaviLag — lazy Supabase browser client
 *
 * The Supabase SDK is ~240 KB of JavaScript. Components that sit on every
 * page (header, auth listener, map store) only need it after the page is
 * on screen, so they load it through this helper instead of importing it
 * at the top. That keeps it out of the first download for every visitor.
 *
 * Usage:
 *   const supabase = await getSupabase();
 */

import type { createClient } from "./client";

type Client = ReturnType<typeof createClient>;

let pending: Promise<Client> | null = null;

export function getSupabase(): Promise<Client> {
  if (!pending) {
    pending = import("./client").then((m) => m.createClient());
  }
  return pending;
}
