"use client";

/**
 * NaviLag — useIsAdmin hook
 *
 * Client-side check for whether the current user is an admin.
 * Queries the `admins` table.
 *
 * IMPORTANT: server-side admin gates (app/admin/layout.tsx) are the
 * source of truth for security. This hook is for CLIENT UI decisions
 * only — e.g. show/hide an "Admin" link in the header. Never rely on
 * it alone to protect data. RLS is the real guard.
 */

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/lazy";
import { useUser } from "@/lib/store/useAuthStore";

export function useIsAdmin() {
  const user = useUser();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;

    (async () => {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        console.error("useIsAdmin: query failed", error);
        setIsAdmin(false);
        return;
      }
      setIsAdmin(data !== null);
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  return {
    isAdmin: isAdmin === true,
    isLoading: isAdmin === null && user !== null,
  };
}
