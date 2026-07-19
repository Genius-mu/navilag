"use client";

/**
 * NaviLag — useTimetable
 *
 * Loads the signed-in user's timetable entries and exposes add/delete.
 * RLS guarantees we only ever see our own rows, so no user_id filtering
 * is needed in the query itself — but we still set user_id on insert
 * because the RLS WITH CHECK requires it to match.
 *
 * State is kept locally and mutated optimistically so the UI feels
 * instant; a failed write reverts and surfaces an error.
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/store/useAuthStore";
import type { TimetableEntry, NewTimetableEntry } from "@/lib/types/timetable";
import { timeToMinutes } from "@/lib/types/timetable";

export function useTimetable() {
  const supabase = createClient();
  const user = useUser();

  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ---------------------------------------------------------------------
  // Load
  // ---------------------------------------------------------------------
  useEffect(() => {
    if (!user) {
      setEntries([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setIsLoading(true);
      const { data, error: fetchErr } = await supabase
        .from("timetable_entries")
        .select("*")
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });

      if (cancelled) return;
      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setEntries((data ?? []) as TimetableEntry[]);
        setError(null);
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  // ---------------------------------------------------------------------
  // Add
  // ---------------------------------------------------------------------
  const addEntry = useCallback(
    async (entry: NewTimetableEntry): Promise<boolean> => {
      if (!user) {
        setError("You need to be signed in to add a class.");
        return false;
      }

      const { data, error: insertErr } = await supabase
        .from("timetable_entries")
        .insert({
          ...entry,
          // Normalize so "phy 104" and "PHY104" don't diverge
          course_code: entry.course_code.replace(/\s+/g, "").toUpperCase(),
          user_id: user.id,
        })
        .select()
        .single();

      if (insertErr || !data) {
        setError(insertErr?.message ?? "Couldn't save that class.");
        return false;
      }

      setEntries((prev) =>
        [...prev, data as TimetableEntry].sort(
          (a, b) =>
            a.day_of_week - b.day_of_week ||
            timeToMinutes(a.start_time) - timeToMinutes(b.start_time),
        ),
      );
      setError(null);
      return true;
    },
    [user, supabase],
  );

  // ---------------------------------------------------------------------
  // Delete — optimistic, reverts on failure
  // ---------------------------------------------------------------------
  const deleteEntry = useCallback(
    async (id: string): Promise<boolean> => {
      const snapshot = entries;
      setEntries((prev) => prev.filter((e) => e.id !== id));

      const { error: deleteErr } = await supabase
        .from("timetable_entries")
        .delete()
        .eq("id", id);

      if (deleteErr) {
        setEntries(snapshot); // revert
        setError(deleteErr.message);
        return false;
      }
      setError(null);
      return true;
    },
    [entries, supabase],
  );

  return {
    entries,
    isLoading,
    error,
    addEntry,
    deleteEntry,
    clearError: () => setError(null),
  };
}
