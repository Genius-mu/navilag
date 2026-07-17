"use client";

/**
 * NaviLag — Admin: Bulk Upload
 *
 * The core admin flow for adding past papers. Drag-and-drop multiple PDFs,
 * fill in metadata per file (course / session / semester), then submit —
 * all uploads run in parallel with per-card status indicators.
 *
 * Uploads go to Supabase Storage under `past-questions/{code}/…` and
 * insert an unverified row into `past_questions`. Admins then approve
 * from the Queue tab.
 *
 * Validation up-front (before upload):
 *   - Must be PDF
 *   - Must be ≤ 10 MB
 *   - Must have course + session + semester filled in
 *
 * If the storage upload succeeds but the DB insert fails, we
 * best-effort delete the orphaned file. Not perfect, but avoids
 * accumulating dead storage rows over time.
 */

import { useEffect, useState } from "react";
import {
  UploadCloud,
  FileText,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/lib/store/useAuthStore";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Course = {
  code: string;
  title: string;
  faculty: string;
  is_general_studies: boolean;
};

type Semester = "harmattan" | "rain";

type UploadStatus =
  | { kind: "pending" }
  | { kind: "uploading" }
  | { kind: "done" }
  | { kind: "error"; message: string };

type FileEntry = {
  id: string;
  file: File;
  courseCode: string;
  session: string;
  semester: Semester | "";
  title: string;
  status: UploadStatus;
};

// Common sessions offered as datalist suggestions. Users can type
// any value (e.g. "2019/2020") — this list is just quick-pick.
const SESSION_SUGGESTIONS = [
  "2024/2025",
  "2023/2024",
  "2022/2023",
  "2021/2022",
  "2020/2021",
];

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BulkUpload({
  onDoneNavigateToQueue,
}: {
  /** Called after at least one upload succeeds — lets the parent switch tabs */
  onDoneNavigateToQueue?: () => void;
}) {
  const user = useUser();
  const supabase = createClient();

  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rejectionError, setRejectionError] = useState<string | null>(null);

  // Load the courses catalog on mount
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("code, title, faculty, is_general_studies")
        .order("is_general_studies", { ascending: false })
        .order("code", { ascending: true });

      if (error) {
        console.error("Failed to load courses:", error);
        setCoursesLoading(false);
        return;
      }
      setCourses(data ?? []);
      setCoursesLoading(false);
    })();
  }, [supabase]);

  // -------------------------------------------------------------------------
  // File adding — validated up-front
  // -------------------------------------------------------------------------

  const handleAddFiles = (fileList: FileList | File[]) => {
    setRejectionError(null);
    const files = Array.from(fileList);

    const accepted: FileEntry[] = [];
    const rejections: string[] = [];

    for (const file of files) {
      if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        rejections.push(`${file.name}: not a PDF`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        rejections.push(`${file.name}: over 10 MB`);
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        courseCode: "",
        session: "",
        semester: "",
        title: "",
        status: { kind: "pending" },
      });
    }

    if (accepted.length > 0) {
      setEntries((prev) => [...prev, ...accepted]);
    }
    if (rejections.length > 0) {
      setRejectionError(
        `Skipped ${rejections.length} file${rejections.length === 1 ? "" : "s"}: ${rejections.join(", ")}`,
      );
    }
  };

  // -------------------------------------------------------------------------
  // Drop zone handlers
  // -------------------------------------------------------------------------

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => setIsDraggingOver(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  // -------------------------------------------------------------------------
  // Per-card mutations
  // -------------------------------------------------------------------------

  const updateEntry = (id: string, patch: Partial<FileEntry>) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    );
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  // -------------------------------------------------------------------------
  // Submit — parallel upload
  // -------------------------------------------------------------------------

  const canSubmit =
    !isSubmitting &&
    entries.length > 0 &&
    entries.every(
      (e) =>
        e.courseCode &&
        e.session.trim() !== "" &&
        e.semester !== "" &&
        e.status.kind !== "done",
    );

  const handleSubmit = async () => {
    if (!user) {
      setRejectionError("You must be signed in as an admin to upload.");
      return;
    }
    setIsSubmitting(true);

    // Upload all in parallel — each entry manages its own state
    await Promise.all(
      entries
        .filter((e) => e.status.kind !== "done")
        .map((entry) => uploadOne(entry)),
    );

    setIsSubmitting(false);

    // If anything succeeded, offer to jump to the queue
    const anyDone = entries.some((e) => e.status.kind === "done");
    if (anyDone) {
      onDoneNavigateToQueue?.();
    }
  };

  const uploadOne = async (entry: FileEntry) => {
    updateEntry(entry.id, { status: { kind: "uploading" } });

    // Build a stable file path
    //   past-questions/{code_lower}/{session-with-dashes}-{semester}-{uuid}.pdf
    const codeLower = entry.courseCode.toLowerCase();
    const sessionSlug = entry.session.replace(/\//g, "-");
    const uuid = crypto.randomUUID();
    const filePath = `${codeLower}/${sessionSlug}-${entry.semester}-${uuid}.pdf`;

    // 1. Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from("past-questions")
      .upload(filePath, entry.file, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      updateEntry(entry.id, {
        status: {
          kind: "error",
          message: uploadError.message || "Upload failed",
        },
      });
      return;
    }

    // 2. Insert DB row
    const { error: insertError } = await supabase
      .from("past_questions")
      .insert({
        course_code: entry.courseCode,
        session: entry.session,
        semester: entry.semester,
        title: entry.title.trim() || null,
        file_path: filePath,
        file_size_bytes: entry.file.size,
        uploaded_by: user!.id,
      });

    if (insertError) {
      // Roll back the storage upload — best-effort
      await supabase.storage.from("past-questions").remove([filePath]);
      updateEntry(entry.id, {
        status: {
          kind: "error",
          message: insertError.message || "Database insert failed",
        },
      });
      return;
    }

    updateEntry(entry.id, { status: { kind: "done" } });
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="flex flex-col gap-6">
      {/* Drop zone */}
      <label
        htmlFor="pyq-file-input"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors
          ${
            isDraggingOver
              ? "border-accent bg-accent/10"
              : "border-border-default bg-bg-elevated/30 hover:bg-bg-elevated/50"
          }
        `}
      >
        <UploadCloud
          className={`h-8 w-8 ${isDraggingOver ? "text-accent" : "text-text-muted"}`}
        />
        <div>
          <p className="font-display text-sm font-medium text-text-primary">
            Drop PDFs here or click to browse
          </p>
          <p className="mt-1 text-xs text-text-muted">
            PDF only, up to 10 MB per file. You can pick several at once.
          </p>
        </div>
        <input
          id="pyq-file-input"
          type="file"
          multiple
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) handleAddFiles(e.target.files);
            e.target.value = ""; // Reset so re-selecting the same file works
          }}
        />
      </label>

      {/* Rejection error */}
      {rejectionError && (
        <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{rejectionError}</span>
        </div>
      )}

      {/* File list */}
      {entries.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
              {entries.length} file{entries.length === 1 ? "" : "s"} to upload
            </div>
            <button
              type="button"
              onClick={() => setEntries([])}
              disabled={isSubmitting}
              className="text-[11px] text-text-muted underline-offset-2 hover:text-text-secondary hover:underline disabled:opacity-40"
            >
              Clear all
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {entries.map((entry) => (
              <FileCard
                key={entry.id}
                entry={entry}
                courses={courses}
                coursesLoading={coursesLoading}
                onChange={(patch) => updateEntry(entry.id, patch)}
                onRemove={() => removeEntry(entry.id)}
                disabled={isSubmitting}
              />
            ))}
          </div>

          {/* Submit */}
          <div className="mt-4 flex items-center justify-end gap-3">
            <span className="text-[11px] text-text-muted">
              {entries.filter((e) => e.status.kind === "done").length}
              {" / "}
              {entries.length} uploaded
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Upload all
                </>
              )}
            </button>
          </div>

          {/* Success banner */}
          {!isSubmitting &&
            entries.length > 0 &&
            entries.every((e) => e.status.kind === "done") && (
              <div className="flex items-start gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-3 text-sm text-success">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="flex flex-1 items-center justify-between gap-3">
                  <span>
                    All uploaded — pending your review in the Queue tab.
                  </span>
                  {onDoneNavigateToQueue && (
                    <button
                      type="button"
                      onClick={onDoneNavigateToQueue}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold underline-offset-2 hover:underline"
                    >
                      <ClipboardList className="h-3 w-3" />
                      Go to Queue
                    </button>
                  )}
                </div>
              </div>
            )}
        </div>
      )}

      {/* Datalist for session suggestions — shared by every card */}
      <datalist id="pyq-session-suggestions">
        {SESSION_SUGGESTIONS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </div>
  );
}

// ---------------------------------------------------------------------------
// File Card — one card per file with its metadata form
// ---------------------------------------------------------------------------

function FileCard({
  entry,
  courses,
  coursesLoading,
  onChange,
  onRemove,
  disabled,
}: {
  entry: FileEntry;
  courses: Course[];
  coursesLoading: boolean;
  onChange: (patch: Partial<FileEntry>) => void;
  onRemove: () => void;
  disabled: boolean;
}) {
  const isLocked =
    entry.status.kind === "uploading" || entry.status.kind === "done";
  const sizeKb = (entry.file.size / 1024).toFixed(0);

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-bg-elevated/40">
      {/* Header: filename + status + remove */}
      <div className="flex items-center gap-3 border-b border-border-subtle px-3 py-2">
        <FileText className="h-4 w-4 shrink-0 text-text-muted" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm text-text-primary">
            {entry.file.name}
          </div>
          <div className="text-[10px] text-text-muted tabular">{sizeKb} KB</div>
        </div>
        <StatusBadge status={entry.status} />
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="grid h-7 w-7 shrink-0 place-items-center rounded text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary disabled:opacity-40"
          aria-label="Remove file"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Metadata form */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2">
        {/* Course */}
        <FieldWrapper label="Course">
          <select
            value={entry.courseCode}
            onChange={(e) => onChange({ courseCode: e.target.value })}
            disabled={isLocked || disabled || coursesLoading}
            className="w-full rounded-md border border-border-default bg-bg-base px-2 py-1.5 text-sm text-text-primary focus:border-accent focus:outline-none disabled:opacity-60"
          >
            <option value="">
              {coursesLoading ? "Loading…" : "Select a course"}
            </option>
            {courses.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
        </FieldWrapper>

        {/* Session */}
        <FieldWrapper label="Session">
          <input
            type="text"
            list="pyq-session-suggestions"
            value={entry.session}
            onChange={(e) => onChange({ session: e.target.value })}
            placeholder="e.g. 2023/2024"
            disabled={isLocked || disabled}
            className="w-full rounded-md border border-border-default bg-bg-base px-2 py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none disabled:opacity-60"
          />
        </FieldWrapper>

        {/* Semester (segmented) */}
        <FieldWrapper label="Semester">
          <div className="flex overflow-hidden rounded-md border border-border-default">
            {(["harmattan", "rain"] as Semester[]).map((s) => {
              const active = entry.semester === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ semester: s })}
                  disabled={isLocked || disabled}
                  className={`
                    flex-1 px-2 py-1.5 text-xs font-medium capitalize transition-colors disabled:opacity-60
                    ${active ? "bg-accent text-accent-fg" : "bg-bg-base text-text-secondary hover:bg-bg-hover"}
                  `}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </FieldWrapper>

        {/* Title (optional) */}
        <FieldWrapper label="Title (optional)">
          <input
            type="text"
            value={entry.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Auto-generated if empty"
            disabled={isLocked || disabled}
            className="w-full rounded-md border border-border-default bg-bg-base px-2 py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none disabled:opacity-60"
          />
        </FieldWrapper>
      </div>

      {/* Error row */}
      {entry.status.kind === "error" && (
        <div className="flex items-start gap-2 border-t border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
          <span>{entry.status.message}</span>
        </div>
      )}
    </div>
  );
}

function FieldWrapper({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

function StatusBadge({ status }: { status: UploadStatus }) {
  switch (status.kind) {
    case "pending":
      return (
        <span className="rounded-full border border-border-subtle bg-bg-base px-2 py-0.5 text-[10px] tabular text-text-muted">
          Pending
        </span>
      );
    case "uploading":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] tabular text-accent">
          <Loader2 className="h-2.5 w-2.5 animate-spin" />
          Uploading
        </span>
      );
    case "done":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[10px] tabular text-success">
          <CheckCircle2 className="h-2.5 w-2.5" />
          Done
        </span>
      );
    case "error":
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-danger/40 bg-danger/10 px-2 py-0.5 text-[10px] tabular text-danger">
          <AlertTriangle className="h-2.5 w-2.5" />
          Failed
        </span>
      );
  }
}
