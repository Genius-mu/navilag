"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Circle, Sparkles, Trophy, RotateCcw } from "lucide-react";

type ChecklistItem = {
  id: string;
  title: string;
  category: string;
  description: string;
};

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: "biometrics",
    title: "Biometric Capture & Portal Setup",
    category: "CITS Centre",
    description: "Captured fingerprints, verified portal login, and checked JAMB upload.",
  },
  {
    id: "medical",
    title: "Toxicology Test & Medical Clearance",
    category: "Multipurpose Hall / Health Centre",
    description: "Completed compulsory blood sample test and physical medical clearance.",
  },
  {
    id: "faculty-clearance",
    title: "Faculty Clearance & File Submission",
    category: "Your Faculty",
    description: "Submitted green screening file and collected course registration form.",
  },
  {
    id: "library-reg",
    title: "Main Library Registration",
    category: "Main Library",
    description: "Registered your student ID card for e-resource access and study hall entry.",
  },
  {
    id: "hostel-checkin",
    title: "Hostel Allocation & Room Check-in",
    category: "Hostel / Hall of Residence",
    description: "Verified hall pass, collected room key, and met hall wardens.",
  },
];

const STORAGE_KEY = "navilag_fresher_checklist";

export default function FresherChecklist() {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setCompleted(JSON.parse(saved));
      }
    } catch {
      // Ignore localStorage errors
    }
    setIsLoaded(true);
  }, []);

  const toggleItem = (id: string) => {
    const updated = { ...completed, [id]: !completed[id] };
    setCompleted(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore errors
    }
  };

  const resetAll = () => {
    setCompleted({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const completedCount = Object.values(completed).filter(Boolean).length;
  const progressPercent = Math.round(
    (completedCount / CHECKLIST_ITEMS.length) * 100
  );

  return (
    <div className="rounded-xl border border-border-default bg-bg-elevated/50 p-6 md:p-8 backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interactive Onboarding</span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            Fresher Readiness Checklist
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Check off key registration tasks as you complete them during week one.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {completedCount > 0 && (
            <button
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}

          <div className="rounded-lg border border-border-subtle bg-bg-surface px-4 py-2 text-right">
            <div className="font-display text-lg font-bold text-accent">
              {progressPercent}%
            </div>
            <div className="text-[10px] text-text-muted">
              {completedCount} of {CHECKLIST_ITEMS.length} done
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-bg-surface border border-border-subtle">
        <div
          className="h-full bg-gradient-to-r from-accent to-emerald-400 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Checklist items */}
      <div className="mt-6 space-y-3">
        {CHECKLIST_ITEMS.map((item) => {
          const isDone = Boolean(completed[item.id]);

          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`group flex items-start gap-3.5 rounded-lg border p-4 cursor-pointer transition-all ${
                isDone
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-border-subtle bg-bg-surface/60 hover:border-border-default hover:bg-bg-surface"
              }`}
            >
              <button
                type="button"
                aria-label={isDone ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
                aria-pressed={isDone}
                className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center text-accent"
              >
                {isDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 text-text-muted transition-colors group-hover:text-text-secondary" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`font-display text-sm font-semibold transition-colors ${
                      isDone
                        ? "text-text-muted line-through"
                        : "text-text-primary group-hover:text-accent"
                    }`}
                  >
                    {item.title}
                  </h4>
                  <span className="shrink-0 rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-muted">
                    {item.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {progressPercent === 100 && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-400">
          <Trophy className="h-5 w-5 shrink-0" />
          <span className="text-xs font-semibold md:text-sm">
            Congratulations! You&apos;ve completed all official fresher setup requirements!
          </span>
        </div>
      )}
    </div>
  );
}
