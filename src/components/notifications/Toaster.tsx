"use client";

import Link from "next/link";
import { useNotifications } from "@/lib/notifications";

const TONE = {
  info: "border-l-navy-600",
  success: "border-l-emerald-500",
  error: "border-l-red-500",
} as const;

/** Small stack of toasts in the bottom-right corner (top on phones). */
export function Toaster() {
  const { toasts, dismissToast } = useNotifications();
  if (toasts.length === 0) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto w-full max-w-sm rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-xl ${TONE[t.tone]}`}
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900">{t.title}</p>
              {t.message && <p className="mt-0.5 text-sm text-slate-600">{t.message}</p>}
              {t.link && (
                <Link
                  href={t.link}
                  onClick={() => dismissToast(t.id)}
                  className="mt-2 inline-block text-sm font-medium text-navy-700 hover:underline"
                >
                  View
                </Link>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
