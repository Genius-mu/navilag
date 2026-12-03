"use client";

/**
 * NaviLag — Lecture notes for one course
 *
 * Same access rule as past papers: anyone can browse the list, opening a
 * file asks signed-out students to sign in first.
 */

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BookOpenText, Eye, Loader2, LogIn, User } from "lucide-react";

import { useAuthStatus } from "@/lib/store/useAuthStore";
import PdfPreviewModal from "@/components/pyq/PdfPreviewModal";

export type CourseNote = {
  id: string;
  title: string;
  lecturer: string | null;
  session: string | null;
  file_path: string;
  view_count: number;
};

export default function CourseNotesList({ notes, courseCode }: { notes: CourseNote[]; courseCode: string }) {
  const authStatus = useAuthStatus();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState<CourseNote | null>(null);

  if (notes.length === 0) return null;

  const handleOpen = (note: CourseNote) => {
    if (authStatus === "loading") return;
    if (authStatus === "signed-out") {
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setOpen(note);
  };

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="font-display text-[10px] font-medium uppercase tracking-[0.18em] text-success">Notes</span>
        <span className="text-[11px] text-text-muted tabular">· {notes.length}</span>
      </div>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {notes.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => handleOpen(n)}
              className="group flex w-full items-center gap-3 rounded-xl border border-border-subtle bg-bg-elevated/40 p-3 text-left transition-colors hover:border-success/50 hover:bg-bg-elevated"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-success/30 bg-success/10 text-success">
                <BookOpenText className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-text-primary">{n.title}</span>
                <span className="mt-0.5 flex items-center gap-3 text-[11px] text-text-muted tabular">
                  {n.lecturer && (
                    <span className="inline-flex min-w-0 items-center gap-1 truncate">
                      <User className="h-3 w-3 shrink-0" />
                      {n.lecturer}
                    </span>
                  )}
                  {n.session && <span>{n.session}</span>}
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {n.view_count}
                  </span>
                </span>
              </span>
              <span className="shrink-0 text-text-muted transition-colors group-hover:text-success">
                {authStatus === "loading" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : authStatus === "signed-out" ? (
                  <LogIn className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <PdfPreviewModal
          open
          onClose={() => setOpen(null)}
          filePath={open.file_path}
          title={`${courseCode} · ${open.title}`}
          noteId={open.id}
        />
      )}
    </section>
  );
}
