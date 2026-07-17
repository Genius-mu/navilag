/**
 * NaviLag — Admin route group layout
 *
 * Gates every route under /admin/* to admins only.
 * Non-admins (or signed-out users) get a 404 — they don't get to know
 * the route exists.
 *
 * This is the ONE place admin auth is enforced for page-level access.
 * Individual admin pages can trust that they're rendering to an admin.
 * Data-level protection is enforced separately by RLS on the tables.
 */

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // Get the current user — must be signed in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  // Check the admins table. The admins_select_self RLS policy
  // ensures users can only see (and thus verify) their OWN row.
  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    notFound();
  }

  return <>{children}</>;
}
