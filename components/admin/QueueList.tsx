"use client";

/**
 * NaviLag — Admin: Verification Queue
 *
 * Lists papers with verified = false. Each row lets you:
 *   - Preview the PDF (modal)
 *   - Approve  →  set verified = true, verified_at, verified_by
 *   - Reject   →  delete the DB row (storage file left behind)
 *
 * Optimistic updates: after any action, the row is removed from the
 * local list immediately (no refetch needed).
 */

import { useEffect, useState } from "react";
import {
  Loader2,
  Eye,
  Check,
  Trash2,
  Clock,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/store/useAuthStore";
import PdfPreviewModal from "@/components/pyq/PdfPreviewModal";

type QueueRow = {
  id: string;
  course_code: string;
  session: string;
  semester: "harmattan" | "rain";
  title: string | null;
  file_path: string;
  file_size_bytes: number | null;
  uploaded_by: string | null;
  created_at: string;
  courses: { title: string } | null;
};

export default function QueueList() {
  const supabase = createClient();
  const user = useUser();

  const [rows, setRows] = useState<QueueRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Which row is currently being acted on (approve/reject in-flight)
  const [busyId, setBusyId] = useState<string | null>(null);

  // Preview modal state
  const [previewing, setPreviewing] = useState<QueueRow | null>(null);

  // -------------------------------------------------------------------------
  // Load queue
  // -------------------------------------------------------------------------
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const { data, error: fetchErr } = await supabase
        .from("past_questions")
        .select(
          `
          id, course_code, session, semester, title, file_path,
          file_size_bytes, uploaded_by, created_at,
          courses ( title )
        `,
        )
        .eq("verified", false)
        .order("created_at", { ascending: false });

      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setRows((data ?? []) as unknown as QueueRow[]);
      }
      setIsLoading(false);
    })();
  }, [supabase]);

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------
  const handleApprove = async (row: QueueRow) => {
    if (!user) return;
    setBusyId(row.id);
    const { error: updateErr } = await supabase
      .from("past_questions")
      .update({
        verified: true,
        verified_at: new Date().toISOString(),
        verified_by: user.id,
      })
      .eq("id", row.id);

    setBusyId(null);
    if (updateErr) {
      setError(`Approve failed: ${updateErr.message}`);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
  };

  const handleReject = async (row: QueueRow) => {
    if (!confirm(`Reject "${formatTitle(row)}"? The DB row will be deleted.`)) {
      return;
    }
    setBusyId(row.id);
    const { error: deleteErr } = await supabase
      .from("past_questions")
      .delete()
      .eq("id", row.id);

    setBusyId(null);
    if (deleteErr) {
      setError(`Reject failed: ${deleteErr.message}`);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-border-subtle bg-bg-elevated/30 p-8">
        <Loader2 className="h-5 w-5 animate-spin text-text-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
        <ClipboardList className="mx-auto h-8 w-8 text-text-muted" />
        <p className="mt-3 font-display text-sm font-medium text-text-secondary">
          No papers waiting for review.
        </p>
        <p className="mt-1 text-xs text-text-muted">
          Uploads from the Upload tab will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
          {rows.length} pending
        </div>

        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.id}>
              <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
                {/* Metadata */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-display text-[10px] font-medium tabular text-text-secondary">
                      {row.course_code}
                    </span>
                    <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[10px] tabular text-text-secondary capitalize">
                      {row.semester}
                    </span>
                    <span className="text-[11px] text-text-muted tabular">
                      {row.session}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm text-text-primary">
                    {formatTitle(row)}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-text-muted tabular">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {timeAgo(row.created_at)}
                    </span>
                    {row.file_size_bytes && (
                      <span>{(row.file_size_bytes / 1024).toFixed(0)} KB</span>
                    )}
                    {row.uploaded_by && (
                      <span>by {row.uploaded_by.slice(0, 8)}</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewing(row)}
                    disabled={busyId === row.id}
                    className="inline-flex items-center gap-1 rounded-md border border-border-default bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-50"
                  >
                    <Eye className="h-3 w-3" />
                    <span className="hidden sm:inline">Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(row)}
                    disabled={busyId === row.id}
                    className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-50"
                  >
                    {busyId === row.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                    <span className="hidden sm:inline">Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(row)}
                    disabled={busyId === row.id}
                    className="inline-flex items-center gap-1 rounded-md border border-danger/40 bg-danger/10 px-2.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span className="hidden sm:inline">Reject</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {previewing && (
        <PdfPreviewModal
          open={true}
          onClose={() => setPreviewing(null)}
          filePath={previewing.file_path}
          title={formatTitle(previewing)}
          allowDownload
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTitle(row: QueueRow): string {
  if (row.title) return row.title;
  const semester = row.semester === "harmattan" ? "Harmattan" : "Rain";
  return `${row.course_code} · ${semester} ${row.session}`;
}

function timeAgo(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const s = Math.floor((now - then) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
