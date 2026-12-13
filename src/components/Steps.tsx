"use client";

import type { ReactNode } from "react";

/** Numbered progress bar for multi-step forms. Steps before `current` (or every step, with allowAll) can be clicked. */
export function Steps({ steps, current, onGo, allowAll }: { steps: string[]; current: number; onGo?: (i: number) => void; allowAll?: boolean }) {
  return (
    <ol className="flex items-center gap-1 sm:gap-2" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
            <button
              type="button"
              disabled={!onGo || active || (!done && !allowAll)}
              onClick={() => onGo?.(i)}
              aria-current={active ? "step" : undefined}
              className="flex min-w-0 items-center gap-2 text-left disabled:cursor-default"
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                  active ? "bg-navy-800 text-white" : done ? "bg-sun-400 text-navy-950" : "bg-slate-200 text-slate-500"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={`hidden truncate text-sm sm:block ${active ? "font-medium text-navy-900" : done ? "text-slate-700" : "text-slate-400"}`}>{label}</span>
            </button>
            {i < steps.length - 1 && <span className={`h-0.5 min-w-3 flex-1 rounded ${done ? "bg-sun-400" : "bg-slate-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

/** Back / Next buttons under a step. */
export function StepNav({
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  busy,
  submit,
  extra,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  busy?: boolean;
  submit?: boolean;
  extra?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      {onBack ? (
        <button type="button" onClick={onBack} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          ← Back
        </button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-3">
        {extra}
        <button
          type={submit ? "submit" : "button"}
          onClick={submit ? undefined : onNext}
          disabled={nextDisabled || busy}
          className="inline-flex items-center gap-2 rounded-lg bg-navy-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-navy-800 disabled:opacity-60"
        >
          {busy && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
          {nextLabel}
        </button>
      </div>
    </div>
  );
}
