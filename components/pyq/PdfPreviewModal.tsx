"use client";

/**
 * NaviLag — PDF Preview Modal
 *
 * Reusable modal that shows a PDF inline via a signed Supabase Storage URL.
 * Used by admin and public paper previews.
 *
 * Features:
 *   - Signed URL lifetime: 5 minutes (renews each time modal opens)
 *   - Body scroll lock while open
 *   - Escape / backdrop click closes
 *   - View tracking (paperId prop): fires RPC to bump view_count and
 *     inserts a paper_views row for the signed-in user. Fire-and-forget.
 *   - Free download button in footer with download_count tracking.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Loader2, AlertTriangle, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const SIGNED_URL_TTL_SECONDS = 300;

export default function PdfPreviewModal({
  open,
  onClose,
  filePath,
  title,
  paperId,
}: {
  open: boolean;
  onClose: () => void;
  filePath: string;
  title: string;
  /** If provided, fires view + download tracking. */
  paperId?: string;
}) {
  const supabase = createClient();
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Generate signed URL + log view when opened
  useEffect(() => {
    if (!open || !filePath) return;
    let cancelled = false;

    (async () => {
      setSignedUrl(null);
      setError(null);

      const { data, error: signErr } = await supabase.storage
        .from("past-questions")
        .createSignedUrl(filePath, SIGNED_URL_TTL_SECONDS);

      if (cancelled) return;
      if (signErr || !data?.signedUrl) {
        setError(signErr?.message || "Couldn't generate preview link");
        return;
      }
      setSignedUrl(data.signedUrl);

      if (paperId) {
        logView(supabase, paperId);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, filePath, paperId, supabase]);

  const handleDownloadClick = () => {
    // Best-effort counter bump — doesn't block the download
    if (paperId) {
      logDownload(supabase, paperId);
    }
  };

  if (!open || !mounted) return null;

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${title}`}
      className="fixed inset-0 z-[100] flex items-stretch justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-5xl flex-col overflow-hidden border border-border-default bg-bg-base shadow-2xl sm:h-[min(90vh,900px)] sm:rounded-xl"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border-default bg-bg-elevated/60 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
              Preview
            </div>
            <div className="mt-0.5 truncate text-sm font-medium text-text-primary">
              {title}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border-default bg-bg-base text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary"
            aria-label="Close preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="relative flex-1 bg-bg-base">
          {error ? (
            <div className="flex h-full items-center justify-center p-6">
              <div className="flex flex-col items-center gap-3 text-center">
                <AlertTriangle className="h-6 w-6 text-danger" />
                <p className="max-w-sm text-sm text-text-secondary">{error}</p>
              </div>
            </div>
          ) : !signedUrl ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-text-muted" />
            </div>
          ) : (
            <iframe
              src={signedUrl}
              title={title}
              className="h-full w-full bg-white"
            />
          )}
        </div>

        {/* Footer */}
        {signedUrl && (
          <div className="flex items-center justify-end gap-2 border-t border-border-default bg-bg-elevated/60 px-4 py-3">
            <a
              href={signedUrl}
              download
              onClick={handleDownloadClick}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <Download className="h-3 w-3" />
              Download PDF
            </a>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}

// ---------------------------------------------------------------------------
// Tracking
// ---------------------------------------------------------------------------

/**
 * Fire-and-forget view logging. Two operations, both server-side:
 *   1. RPC bumps view_count on past_questions (atomic, admin-bypassing)
 *   2. Insert row into paper_views for the audit trail
 * If the user is signed out, both fail silently — RLS blocks them and
 * we swallow the error since browsing without sign-in is expected.
 */
async function logView(
  supabase: ReturnType<typeof createClient>,
  paperId: string,
) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return; // Signed-out; view tracking is a no-op

    await supabase.rpc("increment_view_count", { paper_id: paperId });
    await supabase.from("paper_views").insert({
      paper_id: paperId,
      user_id: user.id,
    });
  } catch (err) {
    console.warn("View tracking failed:", err);
  }
}

/**
 * Fire-and-forget download logging. Just bumps download_count.
 */
async function logDownload(
  supabase: ReturnType<typeof createClient>,
  paperId: string,
) {
  try {
    await supabase.rpc("increment_download_count", { paper_id: paperId });
  } catch (err) {
    console.warn("Download tracking failed:", err);
  }
}

// GET IN JOOOR