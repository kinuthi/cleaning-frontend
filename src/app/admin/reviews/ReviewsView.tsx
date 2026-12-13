"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Chips } from "@/components/admin/adminUi";
import { ReviewItem } from "@/components/commerce/Reviews";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Review } from "@/lib/types";

/** Review moderation: reported reviews first (plan 1.8). */
export function ReviewsView() {
  const { token } = useAuth();
  const [filter, setFilter] = useState("reported");
  const [data, setData] = useState<{ filter: string; list: Review[] } | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    const qs = filter === "reported" ? "?reported=true" : filter === "hidden" ? "?hidden=true" : "";
    api<{ results: Review[] }>(`/admin/reviews${qs}`, { token })
      .then(({ results }) => setData({ filter, list: results }))
      .catch((e: Error) => setError(e.message));
  }, [filter, token]);
  useEffect(load, [load]);

  const moderate = async (r: Review, hidden: boolean) => {
    let reason: string | undefined;
    if (hidden) {
      const x = prompt("Why hide this review? (the vendor sees this)");
      if (x === null) return;
      reason = x.trim() || undefined;
    }
    try {
      await api(`/admin/reviews/${r.id}`, { method: "PATCH", token, body: { hidden, reason } });
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const loading = !data || data.filter !== filter;
  return (
    <div className="space-y-4">
      <Chips
        value={filter}
        onChange={setFilter}
        options={[
          ["reported", "Reported"],
          ["hidden", "Hidden"],
          ["", "All"],
        ]}
      />
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : data.list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No reviews here.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
          {data.list.map((r) => (
            <ReviewItem
              key={r.id}
              review={r}
              footer={
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <span className="text-slate-500">
                    For{" "}
                    {r.business?.slug ? (
                      <Link href={`/b/${r.business.slug}`} target="_blank" className="text-navy-700 underline">
                        {r.business.name}
                      </Link>
                    ) : (
                      r.vendor?.name
                    )}
                  </span>
                  {r.reported && <span className="rounded-full bg-red-50 px-2 py-0.5 font-medium text-red-700">Reported by vendor</span>}
                  {r.hidden && <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">Hidden{r.hiddenReason ? `: ${r.hiddenReason}` : ""}</span>}
                  {r.hidden ? (
                    <button onClick={() => moderate(r, false)} className="font-medium text-navy-700 hover:underline">
                      Show again
                    </button>
                  ) : (
                    <>
                      <button onClick={() => moderate(r, true)} className="font-medium text-red-700 hover:underline">
                        Hide
                      </button>
                      {r.reported && (
                        <button onClick={() => moderate(r, false)} className="font-medium text-navy-700 hover:underline">
                          Keep (dismiss report)
                        </button>
                      )}
                    </>
                  )}
                </div>
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}
