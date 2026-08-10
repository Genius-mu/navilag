"use client";

/**
 * NaviLag — Course admin data layer
 *
 * Loads courses with their faculty pairings joined in, and exposes
 * create / update / delete that keep the courses row and its
 * course_faculties rows in sync.
 *
 * A course's faculties are edited as a whole set: on save we diff the
 * desired slugs against what's stored and insert/delete the difference,
 * rather than trying to track individual toggles. Simpler and correct.
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Faculty = {
  slug: string;
  name: string;
  long_name: string;
  sort_order: number;
};

export type AdminCourse = {
  code: string;
  title: string;
  level: number;
  facultySlugs: string[];
};

export type CourseInput = {
  code: string;
  title: string;
  level: number;
  facultySlugs: string[];
};

export function useCourseAdmin() {
  const supabase = createClient();

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const [facultiesRes, coursesRes, pairingsRes] = await Promise.all([
      supabase
        .from("faculties")
        .select("slug, name, long_name, sort_order")
        .order("sort_order"),
      supabase.from("courses").select("code, title, level").order("code"),
      supabase.from("course_faculties").select("course_code, faculty_slug"),
    ]);

    if (facultiesRes.error || coursesRes.error || pairingsRes.error) {
      setError(
        facultiesRes.error?.message ??
          coursesRes.error?.message ??
          pairingsRes.error?.message ??
          "Failed to load.",
      );
      setIsLoading(false);
      return;
    }

    // Group pairings by course
    const byCode = new Map<string, string[]>();
    for (const p of pairingsRes.data ?? []) {
      const list = byCode.get(p.course_code) ?? [];
      list.push(p.faculty_slug);
      byCode.set(p.course_code, list);
    }

    setFaculties((facultiesRes.data ?? []) as Faculty[]);
    setCourses(
      (coursesRes.data ?? []).map((c) => ({
        code: c.code,
        title: c.title,
        level: c.level,
        facultySlugs: byCode.get(c.code) ?? [],
      })),
    );
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  // ---- Create ----
  const createCourse = useCallback(
    async (input: CourseInput): Promise<boolean> => {
      const code = input.code.replace(/\s+/g, "").toUpperCase();

      const { error: courseErr } = await supabase.from("courses").insert({
        code,
        title: input.title.trim(),
        level: input.level,
        // faculty column still exists (dropped in a later round); set it to
        // the first ticked faculty's NAME so the old code paths stay valid.
        faculty: facultyNameForSlug(input.facultySlugs[0]),
      });

      if (courseErr) {
        setError(courseErr.message);
        return false;
      }

      if (input.facultySlugs.length > 0) {
        const { error: pairErr } = await supabase
          .from("course_faculties")
          .insert(
            input.facultySlugs.map((slug) => ({
              course_code: code,
              faculty_slug: slug,
            })),
          );
        if (pairErr) {
          setError(pairErr.message);
          return false;
        }
      }

      await load();
      return true;
    },
    // facultyNameForSlug closes over `faculties`
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supabase, load, faculties],
  );

  // ---- Update (title, level, faculty set) ----
  const updateCourse = useCallback(
    async (
      code: string,
      input: Omit<CourseInput, "code">,
    ): Promise<boolean> => {
      const { error: updateErr } = await supabase
        .from("courses")
        .update({
          title: input.title.trim(),
          level: input.level,
          faculty: facultyNameForSlug(input.facultySlugs[0]),
        })
        .eq("code", code);

      if (updateErr) {
        setError(updateErr.message);
        return false;
      }

      // Diff the faculty set: figure out what to add and remove
      const existing = courses.find((c) => c.code === code)?.facultySlugs ?? [];
      const desired = input.facultySlugs;

      const toAdd = desired.filter((s) => !existing.includes(s));
      const toRemove = existing.filter((s) => !desired.includes(s));

      if (toAdd.length > 0) {
        const { error: addErr } = await supabase
          .from("course_faculties")
          .insert(
            toAdd.map((slug) => ({ course_code: code, faculty_slug: slug })),
          );
        if (addErr) {
          setError(addErr.message);
          return false;
        }
      }

      for (const slug of toRemove) {
        const { error: delErr } = await supabase
          .from("course_faculties")
          .delete()
          .eq("course_code", code)
          .eq("faculty_slug", slug);
        if (delErr) {
          setError(delErr.message);
          return false;
        }
      }

      await load();
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supabase, load, courses, faculties],
  );

  // ---- Delete ----
  const deleteCourse = useCallback(
    async (code: string): Promise<boolean> => {
      // course_faculties rows cascade on courses delete
      const { error: delErr } = await supabase
        .from("courses")
        .delete()
        .eq("code", code);
      if (delErr) {
        setError(delErr.message);
        return false;
      }
      await load();
      return true;
    },
    [supabase, load],
  );

  function facultyNameForSlug(slug: string | undefined): string {
    if (!slug) return "Science";
    return faculties.find((f) => f.slug === slug)?.name ?? "Science";
  }

  return {
    faculties,
    courses,
    isLoading,
    error,
    createCourse,
    updateCourse,
    deleteCourse,
    reload: load,
    clearError: () => setError(null),
  };
}
