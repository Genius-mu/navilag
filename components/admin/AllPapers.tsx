"use client";

/**
 * NaviLag — Admin: All Papers
 *
 * Lists verified papers with course filter + text search.
 * Each row lets you:
 *   - Preview the PDF (modal)
 *   - Un-verify  →  set verified = false (returns row to the queue)
 *   - Delete     →  delete the DB row (storage file left behind)
 */

import { useEffect, useMemo, useState } from "react";
import {
  Loader2,
  Eye,
  Undo2,
  Trash2,
  Search,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import PdfPreviewModal from "@/components/pyq/PdfPreviewModal";

type Row = {
  id: string;
  course_code: string;
  session: string;
  semester: "harmattan" | "rain";
  title: string | null;
  file_path: string;
  file_size_bytes: number | null;
  view_count: number;
  download_count: number;
  created_at: string;
};

export default function AllPapers() {
  const supabase = createClient();

  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [courseFilter, setCourseFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewing, setPreviewing] = useState<Row | null>(null);

  // -------------------------------------------------------------------------
  // Load verified papers
  // -------------------------------------------------------------------------
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const { data, error: fetchErr } = await supabase
        .from("past_questions")
        .select(
          `id, course_code, session, semester, title, file_path,
           file_size_bytes, view_count, download_count, created_at`,
        )
        .eq("verified", true)
        .order("created_at", { ascending: false });

      if (fetchErr) setError(fetchErr.message);
      else setRows((data ?? []) as Row[]);
      setIsLoading(false);
    })();
  }, [supabase]);

  // -------------------------------------------------------------------------
  // Filter + search (client-side — small admin dataset)
  // -------------------------------------------------------------------------
  const filteredRows = useMemo(() => {
    let out = rows;
    if (courseFilter) out = out.filter((r) => r.course_code === courseFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      out = out.filter(
        (r) =>
          r.course_code.toLowerCase().includes(q) ||
          r.session.toLowerCase().includes(q) ||
          (r.title ?? "").toLowerCase().includes(q),
      );
    }
    return out;
  }, [rows, courseFilter, searchQuery]);

  const distinctCourses = useMemo(
    () => Array.from(new Set(rows.map((r) => r.course_code))).sort(),
    [rows],
  );

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------
  const handleUnverify = async (row: Row) => {
    if (!confirm(`Send "${formatTitle(row)}" back to the queue?`)) return;
    setBusyId(row.id);
    const { error: updateErr } = await supabase
      .from("past_questions")
      .update({ verified: false, verified_at: null, verified_by: null })
      .eq("id", row.id);
    setBusyId(null);
    if (updateErr) {
      setError(`Un-verify failed: ${updateErr.message}`);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
  };

  const handleDelete = async (row: Row) => {
    if (
      !confirm(
        `Delete "${formatTitle(row)}"? This removes the DB row permanently. (Storage file will remain but be unreachable.)`,
      )
    )
      return;
    setBusyId(row.id);
    const { error: deleteErr } = await supabase
      .from("past_questions")
      .delete()
      .eq("id", row.id);
    setBusyId(null);
    if (deleteErr) {
      setError(`Delete failed: ${deleteErr.message}`);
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

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by code, session, or title"
              className="w-full rounded-md border border-border-default bg-bg-base py-2 pl-8 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            <option value="">All courses</option>
            {distinctCourses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
          {filteredRows.length} of {rows.length} verified
        </div>

        {filteredRows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-text-muted" />
            <p className="mt-3 font-display text-sm font-medium text-text-secondary">
              {rows.length === 0
                ? "No verified papers yet."
                : "Nothing matches those filters."}
            </p>
            {rows.length === 0 && (
              <p className="mt-1 text-xs text-text-muted">
                Approve papers from the Queue tab to see them here.
              </p>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {filteredRows.map((row) => (
              <li key={row.id}>
                <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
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
                      <span>{row.view_count} views</span>
                      <span>{row.download_count} downloads</span>
                      {row.file_size_bytes && (
                        <span>
                          {(row.file_size_bytes / 1024).toFixed(0)} KB
                        </span>
                      )}
                    </div>
                  </div>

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
                      onClick={() => handleUnverify(row)}
                      disabled={busyId === row.id}
                      title="Move back to queue"
                      className="inline-flex items-center gap-1 rounded-md border border-border-default bg-bg-elevated px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-50"
                    >
                      {busyId === row.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Undo2 className="h-3 w-3" />
                      )}
                      <span className="hidden sm:inline">Un-verify</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      disabled={busyId === row.id}
                      className="inline-flex items-center gap-1 rounded-md border border-danger/40 bg-danger/10 px-2.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {previewing && (
        <PdfPreviewModal
          open={true}
          onClose={() => setPreviewing(null)}
          filePath={previewing.file_path}
          title={formatTitle(previewing)}
          adminDownload
        />
      )}
    </>
  );
}

function formatTitle(row: Row): string {
  if (row.title) return row.title;
  const semester = row.semester === "harmattan" ? "Harmattan" : "Rain";
  return `${row.course_code} · ${semester} ${row.session}`;
}
