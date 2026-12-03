"use client";

/**
 * NaviLag — Admin: Lecture notes
 *
 * Upload a PDF of notes for a course (live immediately — only admins can
 * upload), and see / delete existing notes. Files go to the
 * `past-questions` bucket under notes/{code}/…
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpenText, Loader2, Trash2, UploadCloud, AlertTriangle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Course = { code: string; title: string };
type Note = {
  id: string;
  course_code: string;
  title: string;
  lecturer: string | null;
  session: string | null;
  file_path: string;
  view_count: number;
  created_at: string;
};

const MAX_BYTES = 20 * 1024 * 1024;

export default function NotesManager() {
  const supabase = useMemo(() => createClient(), []);
  const [courses, setCourses] = useState<Course[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [courseCode, setCourseCode] = useState("");
  const [title, setTitle] = useState("");
  const [lecturer, setLecturer] = useState("");
  const [session, setSession] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [c, n] = await Promise.all([
      supabase.from("courses").select("code, title").order("code"),
      supabase
        .from("course_notes")
        .select("id, course_code, title, lecturer, session, file_path, view_count, created_at")
        .order("created_at", { ascending: false }),
    ]);
    setCourses((c.data as Course[]) ?? []);
    if (n.error) {
      setTableMissing(true);
    } else {
      setTableMissing(false);
      setNotes((n.data as Note[]) ?? []);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const validCourse = courses.some((c) => c.code === courseCode.trim().toUpperCase());

  const pickFile = (f: File | null) => {
    setMsg(null);
    if (!f) return setFile(null);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setMsg({ ok: false, text: "Notes must be a PDF." });
      return;
    }
    if (f.size > MAX_BYTES) {
      setMsg({ ok: false, text: "That file is over 20 MB." });
      return;
    }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim());
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !validCourse || title.trim().length < 2) return;
    setBusy(true);
    setMsg(null);

    const code = courseCode.trim().toUpperCase();
    const path = `notes/${code.toLowerCase()}/${crypto.randomUUID()}.pdf`;

    const up = await supabase.storage
      .from("past-questions")
      .upload(path, file, { contentType: "application/pdf", upsert: false });
    if (up.error) {
      setBusy(false);
      setMsg({ ok: false, text: up.error.message || "Upload failed." });
      return;
    }

    const ins = await supabase.from("course_notes").insert({
      course_code: code,
      title: title.trim(),
      lecturer: lecturer.trim() || null,
      session: session.trim() || null,
      file_path: path,
      file_size_bytes: file.size,
    });
    if (ins.error) {
      await supabase.storage.from("past-questions").remove([path]);
      setBusy(false);
      setMsg({ ok: false, text: ins.error.message || "Couldn't save the note." });
      return;
    }

    setBusy(false);
    setMsg({ ok: true, text: `Live on /pyq/course/${code.toLowerCase()}` });
    setFile(null);
    setTitle("");
    setLecturer("");
    load();
  };

  const remove = async (note: Note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    const del = await supabase.from("course_notes").delete().eq("id", note.id);
    if (del.error) return setMsg({ ok: false, text: del.error.message });
    await supabase.storage.from("past-questions").remove([note.file_path]);
    setNotes((ns) => ns.filter((n) => n.id !== note.id));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-5 w-5 animate-spin text-text-muted" />
      </div>
    );
  }

  if (tableMissing) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm text-warning">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          Notes aren&apos;t set up in the database yet. Run{" "}
          <code className="rounded bg-bg-base px-1 py-0.5 text-xs">supabase/migrations/20261203_course_notes.sql</code>{" "}
          in the Supabase SQL editor, then reload.
        </div>
      </div>
    );
  }

  const shown = notes.filter((n) =>
    filter ? `${n.course_code} ${n.title} ${n.lecturer ?? ""}`.toLowerCase().includes(filter.toLowerCase()) : true,
  );

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-border-default bg-bg-elevated/50 p-4">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-bg-base/50 px-4 py-6 text-center text-sm text-text-secondary hover:border-accent/60">
          <UploadCloud className="h-5 w-5 text-accent" />
          {file ? <span className="font-medium text-text-primary">{file.name}</span> : "Choose a PDF of notes"}
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Course code">
            <input
              list="notes-courses"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              placeholder="PHY101"
              className={inputCls}
            />
            <datalist id="notes-courses">
              {courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.title}
                </option>
              ))}
            </datalist>
            {courseCode && !validCourse && (
              <span className="text-[11px] text-warning">Not in the course list — add it in the Courses tab first.</span>
            )}
          </Field>
          <Field label="Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Week 1–4: Mechanics" className={inputCls} />
          </Field>
          <Field label="Lecturer (optional)">
            <input value={lecturer} onChange={(e) => setLecturer(e.target.value)} placeholder="Dr. Adeyemi" className={inputCls} />
          </Field>
          <Field label="Session (optional)">
            <input value={session} onChange={(e) => setSession(e.target.value)} placeholder="2025/2026" className={inputCls} />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-3">
          {msg ? (
            <span className={`inline-flex items-center gap-1.5 text-xs ${msg.ok ? "text-success" : "text-danger"}`}>
              {msg.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              {msg.text}
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={busy || !file || !validCourse || title.trim().length < 2}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            Publish notes
          </button>
        </div>
      </form>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-text-primary">{notes.length} notes</span>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" className={`${inputCls} max-w-[200px]`} />
        </div>
        {shown.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-muted">No notes yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {shown.map((n) => (
              <li key={n.id} className="flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-elevated/40 p-3">
                <BookOpenText className="h-4 w-4 shrink-0 text-success" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-text-primary">
                    <span className="mr-2 font-display text-xs text-text-secondary">{n.course_code}</span>
                    {n.title}
                  </div>
                  <div className="text-[11px] text-text-muted">
                    {[n.lecturer, n.session, `${n.view_count} views`].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(n)}
                  aria-label={`Delete ${n.title}`}
                  className="grid h-8 w-8 place-items-center rounded-md text-text-muted hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:border-accent focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-text-muted">{label}</span>
      {children}
    </label>
  );
}
