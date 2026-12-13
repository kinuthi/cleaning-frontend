"use client";

import { useCallback, useEffect, useState } from "react";
import { RatingSummary, ReviewItem } from "@/components/commerce/Reviews";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Rating, Review } from "@/lib/types";

export default function VendorReviewsPage() {
  const { token } = useAuth();
  const [data, setData] = useState<{ rating?: Rating; results: Review[] } | null>(null);
  const [error, setError] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});

  const load = useCallback(() => {
    api<{ rating?: Rating; results: Review[] }>("/me/reviews", { token })
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [token]);
  useEffect(load, [load]);

  const send = async (id: string) => {
    setError("");
    try {
      await api(`/me/reviews/${id}/reply`, { method: "POST", token, body: { body: reply[id] } });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const report = async (id: string) => {
    if (!confirm("Report this review to our team? Use this for abusive or fake reviews.")) return;
    try {
      await api(`/me/reviews/${id}/report`, { method: "POST", token });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!data) return error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : <p className="text-slate-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <RatingSummary rating={data.rating} />
      </section>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <section className="rounded-xl border border-slate-200 bg-white px-5 shadow-sm">
        {data.results.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No reviews yet. Customers can review you after a completed booking or order.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.results.map((r) => (
              <ReviewItem
                key={r.id}
                review={r}
                footer={
                  <div className="mt-2 space-y-2">
                    {r.hidden && <p className="text-xs text-red-700">Hidden by our team{r.hiddenReason ? `: ${r.hiddenReason}` : ""}</p>}
                    {!r.reply && (
                      <div className="flex gap-2">
                        <input
                          value={reply[r.id] ?? ""}
                          onChange={(e) => setReply((x) => ({ ...x, [r.id]: e.target.value }))}
                          placeholder="Write a public reply (once)"
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                        <button onClick={() => send(r.id)} disabled={!reply[r.id]?.trim()} className="rounded-lg bg-navy-700 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60">
                          Reply
                        </button>
                      </div>
                    )}
                    {r.reported ? (
                      <p className="text-xs text-slate-500">Reported. Our team is looking at it.</p>
                    ) : (
                      !r.hidden && (
                        <button onClick={() => report(r.id)} className="text-xs text-slate-500 hover:text-red-700">
                          Report this review
                        </button>
                      )
                    )}
                  </div>
                }
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
