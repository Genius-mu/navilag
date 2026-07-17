"use client";

/**
 * NaviLag — PDF Preview Modal
 *
 * Reusable modal that shows a PDF inline via signed Supabase Storage URL.
 * Used by admin (queue + all papers) and later the public paper page.
 *
 * How it works:
 *   1. Parent opens the modal with a { filePath, title } prop
 *   2. On mount we ask Supabase for a short-lived signed URL (5 min)
 *   3. The URL feeds an <iframe> — browsers render PDFs natively
 *
 * Closes on: X button, Escape key, or backdrop click.
 * Locks body scroll while open.
 *
 * Note on iOS Safari: some versions download PDFs instead of previewing
 * inline. We accept that for now — for admin verification you can just
 * use a laptop. Public viewer can add a react-pdf fallback later.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Loader2, AlertTriangle, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes

export default function PdfPreviewModal({
  open,
  onClose,
  filePath,
  title,
  /** Show a download button in the footer (admin only for now) */
  allowDownload = false,
}: {
  open: boolean;
  onClose: () => void;
  filePath: string;
  title: string;
  allowDownload?: boolean;
}) {
  const supabase = createClient();
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Track mount so createPortal doesn't error during SSR
  useEffect(() => setMounted(true), []);

  // Body scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Escape closes
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Generate signed URL when opened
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
    })();

    return () => {
      cancelled = true;
    };
  }, [open, filePath, supabase]);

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
        {allowDownload && signedUrl && (
          <div className="flex items-center justify-end gap-2 border-t border-border-default bg-bg-elevated/60 px-4 py-3">
            <a
              href={signedUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-md border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text-primary"
            >
              <Download className="h-3 w-3" />
              Download
            </a>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
