"use client";

/**
 * NaviLag — Admin: Course Manager
 *
 * Add a course once, tick every faculty that offers it. Because papers
 * attach to a course code (not a faculty), one MTH101 row surfaces on
 * every faculty page that teaches it — no duplication.
 *
 * The add/edit form is a centered modal so editing a course far down the
 * list doesn't shove a form to the top out of view.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  X,
  Loader2,
  AlertTriangle,
  Pencil,
  Trash2,
  Check,
  BookOpen,
} from "lucide-react";
import {
  useCourseAdmin,
  type AdminCourse,
  type Faculty,
} from "@/lib/hooks/useCourseAdmin";

export default function CourseManager() {
  const {
    faculties,
    courses,
    isLoading,
    error,
    createCourse,
    updateCourse,
    deleteCourse,
    clearError,
  } = useCourseAdmin();

  // null = closed; "new" = add form; an AdminCourse = edit that course
  const [formState, setFormState] = useState<"new" | AdminCourse | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-border-subtle bg-bg-elevated/30 p-8">
        <Loader2 className="h-5 w-5 animate-spin text-text-muted" />
      </div>
    );
  }

  const editing = formState === "new" ? null : formState;

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={clearError} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setFormState("new")}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-dashed border-border-default bg-bg-elevated/30 text-sm font-medium text-text-secondary transition-colors hover:border-accent/40 hover:bg-bg-elevated hover:text-text-primary sm:w-auto sm:px-5"
      >
        <Plus className="h-4 w-4" />
        Add a course
      </button>

      <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
        {courses.length} course{courses.length === 1 ? "" : "s"}
      </div>

      <ul className="flex flex-col gap-2">
        {courses.map((course) => (
          <li key={course.code}>
            <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border-subtle bg-bg-elevated text-accent">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-medium tabular text-text-primary">
                    {course.code}
                  </span>
                  <span className="text-[10px] tabular text-text-muted">
                    {course.level}L
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-text-secondary">
                  {course.title}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {course.facultySlugs.length === 0 ? (
                    <span className="rounded border border-warning/40 bg-warning/10 px-1.5 py-0.5 text-[10px] text-warning">
                      No faculty — won&apos;t appear anywhere
                    </span>
                  ) : (
                    course.facultySlugs.map((slug) => (
                      <span
                        key={slug}
                        className="rounded border border-border-subtle bg-bg-elevated px-1.5 py-0.5 text-[10px] tabular text-text-secondary"
                      >
                        {slug}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFormState(course)}
                  className="grid h-7 w-7 place-items-center rounded-md text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
                  aria-label={`Edit ${course.code}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <DeleteButton
                  code={course.code}
                  onDelete={() => deleteCourse(course.code)}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {formState !== null && (
        <CourseFormModal
          faculties={faculties}
          initial={editing}
          onClose={() => setFormState(null)}
          onSubmit={async (input) => {
            const ok = editing
              ? await updateCourse(editing.code, input)
              : await createCourse(input);
            if (ok) setFormState(null);
            return ok;
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modal form
// ---------------------------------------------------------------------------

function CourseFormModal({
  faculties,
  initial,
  onClose,
  onSubmit,
}: {
  faculties: Faculty[];
  initial: AdminCourse | null;
  onClose: () => void;
  onSubmit: (input: {
    code: string;
    title: string;
    level: number;
    facultySlugs: string[];
  }) => Promise<boolean>;
}) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [level, setLevel] = useState(initial?.level ?? 100);
  const [slugs, setSlugs] = useState<string[]>(initial?.facultySlugs ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const isEdit = initial !== null;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const toggle = (slug: string) =>
    setSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!code.trim()) return setLocalError("Course code is required.");
    if (!title.trim()) return setLocalError("Course title is required.");
    if (slugs.length === 0)
      return setLocalError("Tick at least one faculty that offers this.");

    setIsSubmitting(true);
    const ok = await onSubmit({
      code: code.trim(),
      title: title.trim(),
      level,
      facultySlugs: slugs,
    });
    setIsSubmitting(false);
    if (!ok)
      setLocalError(
        "Couldn't save. A course with that code may already exist.",
      );
  };

  if (!mounted) return null;

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? `Edit ${initial.code}` : "New course"}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden border border-border-default bg-bg-base shadow-2xl sm:rounded-xl"
      >
        {/* Accent topline */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, color-mix(in srgb, var(--accent) 80%, transparent), transparent)",
          }}
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-default px-4 py-3">
          <div className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
            {isEdit ? `Edit ${initial.code}` : "New course"}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-md text-text-muted transition-colors hover:bg-bg-hover hover:text-text-primary"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex flex-col gap-4 overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 sm:col-span-1">
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
                Code
              </span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={isEdit || isSubmitting}
                placeholder="PHY104"
                className="rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm tabular text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
                Title
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isSubmitting}
                placeholder="General Physics IV"
                className="rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
              Level
            </span>
            <select
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              disabled={isSubmitting}
              className="w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none disabled:opacity-60 sm:w-40"
            >
              {[100, 200, 300, 400, 500].map((l) => (
                <option key={l} value={l}>
                  {l} Level
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
              Faculties that offer this — tick all that apply
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {faculties.map((f) => {
                const on = slugs.includes(f.slug);
                return (
                  <button
                    key={f.slug}
                    type="button"
                    onClick={() => toggle(f.slug)}
                    disabled={isSubmitting}
                    className={`
                      inline-flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-left text-xs font-medium transition-colors disabled:opacity-60
                      ${
                        on
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border-default bg-bg-base text-text-secondary hover:bg-bg-hover"
                      }
                    `}
                  >
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                        on
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-border-default"
                      }`}
                    >
                      {on && <Check className="h-2.5 w-2.5" />}
                    </span>
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          {localError && (
            <div className="flex items-start gap-2 rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border-default p-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {isEdit ? "Save changes" : "Add course"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );

  return createPortal(node, document.body);
}

function DeleteButton({
  code,
  onDelete,
}: {
  code: string;
  onDelete: () => Promise<boolean>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={async () => {
            setIsDeleting(true);
            await onDelete();
          }}
          disabled={isDeleting}
          className="rounded-md border border-danger/40 bg-danger/10 px-2 py-1 text-[10px] font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-50"
        >
          {isDeleting ? "…" : "Delete"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={isDeleting}
          className="rounded-md px-2 py-1 text-[10px] text-text-muted transition-colors hover:text-text-secondary"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="grid h-7 w-7 place-items-center rounded-md text-text-muted transition-colors hover:bg-bg-hover hover:text-danger"
      aria-label={`Delete ${code}`}
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
