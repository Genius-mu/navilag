"use client";

/**
 * NaviLag — Past papers · Course paper list
 *
 * Client component. Groups the course's verified papers by session (year)
 * for scannable display, and manages the preview modal state.
 *
 * Auth-gating:
 *   - Signed in       → clicking Preview opens the modal
 *   - Signed out      → clicking Preview redirects to /sign-in?next=<here>
 *   - Loading         → button shows a subtle spinner rather than acting
 *
 * View tracking fires from inside the modal (see PdfPreviewModal).
 */

import { useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Eye, FileText, Clock, LogIn, Loader2 } from "lucide-react";
import { useAuthStatus } from "@/lib/store/useAuthStore";
import PdfPreviewModal from "@/components/pyq/PdfPreviewModal";

export type CoursePaper = {
  id: string;
  session: string;
  semester: "harmattan" | "rain";
  title: string | null;
  file_path: string;
  view_count: number;
  created_at: string;
};

type SessionGroup = {
  session: string;
  papers: CoursePaper[];
};

export default function CoursePaperList({
  papers,
  courseCode,
}: {
  papers: CoursePaper[];
  courseCode: string;
}) {
  const authStatus = useAuthStatus();
  const router = useRouter();
  const pathname = usePathname();

  const [previewing, setPreviewing] = useState<CoursePaper | null>(null);

  // Group by session, newest first. Within a session, harmattan then rain.
  const groups = useMemo<SessionGroup[]>(() => {
    const bySession = new Map<string, CoursePaper[]>();
    for (const p of papers) {
      const bucket = bySession.get(p.session) ?? [];
      bucket.push(p);
      bySession.set(p.session, bucket);
    }
    // Sort sessions descending — most recent year first
    const orderedSessions = Array.from(bySession.keys()).sort((a, b) =>
      b.localeCompare(a),
    );
    return orderedSessions.map((session) => ({
      session,
      papers: (bySession.get(session) ?? []).sort((a, b) =>
        a.semester === "harmattan" ? -1 : 1,
      ),
    }));
  }, [papers]);

  // ---------- Empty state ----------
  if (papers.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
        <FileText className="mx-auto h-8 w-8 text-text-muted" />
        <p className="mt-3 font-display text-sm font-medium text-text-secondary">
          No papers for {courseCode} yet.
        </p>
        <p className="mt-1 text-xs text-text-muted">
          We&apos;re still sourcing content. Check back soon.
        </p>
      </div>
    );
  }

  // ---------- Paper action handler ----------
  const handlePreview = (paper: CoursePaper) => {
    if (authStatus === "loading") return; // Ignore — spinner shown on button

    if (authStatus === "signed-out") {
      // Send to sign-in, come back here after
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setPreviewing(paper);
  };

  // ---------- Render ----------
  return (
    <>
      <div className="flex flex-col gap-8">
        {groups.map((group) => (
          <SessionSection
            key={group.session}
            group={group}
            authStatus={authStatus}
            onPreview={handlePreview}
          />
        ))}
      </div>

      {previewing && (
        <PdfPreviewModal
          open={true}
          onClose={() => setPreviewing(null)}
          filePath={previewing.file_path}
          title={formatTitle(previewing, courseCode)}
          paperId={previewing.id}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function SessionSection({
  group,
  authStatus,
  onPreview,
}: {
  group: SessionGroup;
  authStatus: "loading" | "signed-in" | "signed-out";
  onPreview: (paper: CoursePaper) => void;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="font-display text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted">
          Session
        </span>
        <span className="font-display text-sm font-semibold tabular text-text-primary">
          {group.session}
        </span>
        <span className="text-[11px] text-text-muted tabular">
          · {group.papers.length} paper{group.papers.length === 1 ? "" : "s"}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {group.papers.map((paper) => (
          <li key={paper.id}>
            <div className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-subtle bg-bg-elevated text-accent">
                <FileText className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[10px] tabular text-text-secondary capitalize">
                    {paper.semester}
                  </span>
                  <span className="text-[11px] text-text-muted tabular">
                    {paper.session}
                  </span>
                </div>
                {paper.title && (
                  <div className="mt-1 truncate text-sm text-text-primary">
                    {paper.title}
                  </div>
                )}
                <div className="mt-1 flex items-center gap-3 text-[11px] text-text-muted tabular">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {paper.view_count} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {timeAgo(paper.created_at)}
                  </span>
                </div>
              </div>

              <PreviewButton
                authStatus={authStatus}
                onClick={() => onPreview(paper)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PreviewButton({
  authStatus,
  onClick,
}: {
  authStatus: "loading" | "signed-in" | "signed-out";
  onClick: () => void;
}) {
  if (authStatus === "loading") {
    return (
      <div className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-default bg-bg-elevated px-3 text-xs text-text-muted">
        <Loader2 className="h-3 w-3 animate-spin" />
      </div>
    );
  }

  if (authStatus === "signed-out") {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border-default bg-bg-elevated px-3 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary"
      >
        <LogIn className="h-3 w-3" />
        Sign in to preview
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-accent px-3 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
    >
      <Eye className="h-3 w-3" />
      Preview
    </button>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTitle(paper: CoursePaper, courseCode: string): string {
  if (paper.title) return paper.title;
  const semester = paper.semester === "harmattan" ? "Harmattan" : "Rain";
  return `${courseCode} · ${semester} ${paper.session}`;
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
