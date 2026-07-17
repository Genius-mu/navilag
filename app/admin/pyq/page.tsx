"use client";

/**
 * NaviLag — Admin: Past papers page
 *
 * Tabbed admin dashboard for managing PYQ content:
 *   - Upload:   bulk PDF upload with per-file metadata (Round 2)
 *   - Queue:    unverified papers awaiting approval (Round 3)
 *   - All papers: verified papers, edit/delete (Round 3)
 *
 * Access is gated by app/admin/layout.tsx — this component can trust
 * that it's rendering to an admin.
 */

import { useState } from "react";
import {
  UploadCloud,
  ClipboardList,
  FileText,
  ShieldCheck,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";

type TabId = "upload" | "queue" | "all";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "upload", label: "Upload", icon: <UploadCloud className="h-4 w-4" /> },
  { id: "queue", label: "Queue", icon: <ClipboardList className="h-4 w-4" /> },
  { id: "all", label: "All papers", icon: <FileText className="h-4 w-4" /> },
];

export default function AdminPyqPage() {
  const [tab, setTab] = useState<TabId>("upload");

  return (
    <main className="min-h-dvh">
      <SiteHeader />

      <div className="mx-auto max-w-4xl px-5 pb-16 pt-6 md:px-8">
        {/* Eyebrow */}
        <div className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Admin
          </span>
        </div>

        {/* Title + admin badge */}
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-4xl">
              Past papers
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
              Upload PDFs, verify submissions, manage the catalog. Everything
              here is admin-only.
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-medium text-accent">
            <ShieldCheck className="h-3 w-3" />
            <span>Admin</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-1 border-b border-border-subtle">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`
                  -mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors
                  ${
                    active
                      ? "border-accent text-text-primary"
                      : "border-transparent text-text-muted hover:text-text-secondary"
                  }
                `}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab body */}
        <div className="mt-6">
          {tab === "upload" && <UploadPlaceholder />}
          {tab === "queue" && <QueuePlaceholder />}
          {tab === "all" && <AllPapersPlaceholder />}
        </div>
      </div>
    </main>
  );
}

function UploadPlaceholder() {
  return (
    <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
      <UploadCloud className="mx-auto h-8 w-8 text-text-muted" />
      <p className="mt-3 font-display text-sm font-medium text-text-secondary">
        Bulk upload UI coming next.
      </p>
      <p className="mt-1 text-xs text-text-muted">
        Round 2 will render the drop zone, per-file metadata form, and submit
        here.
      </p>
    </div>
  );
}

function QueuePlaceholder() {
  return (
    <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
      <ClipboardList className="mx-auto h-8 w-8 text-text-muted" />
      <p className="mt-3 font-display text-sm font-medium text-text-secondary">
        Verification queue coming in Round 3.
      </p>
    </div>
  );
}

function AllPapersPlaceholder() {
  return (
    <div className="rounded-lg border border-dashed border-border-subtle bg-bg-elevated/30 p-8 text-center">
      <FileText className="mx-auto h-8 w-8 text-text-muted" />
      <p className="mt-3 font-display text-sm font-medium text-text-secondary">
        All-papers list coming in Round 3.
      </p>
    </div>
  );
}
