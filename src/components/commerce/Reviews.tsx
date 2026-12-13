"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { REVIEW_CRITERIA, type Rating, type Review, type ReviewCriterion } from "@/lib/types";

export const CRITERION_LABEL: Record<ReviewCriterion, string> = {
  quality: "Quality of work",
  punctuality: "Punctuality",
  professionalism: "Professionalism",
  communication: "Communication",
  value: "Value for money",
};

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex text-sun-500" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={value >= i - 0.25 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </svg>
      ))}
    </span>
  );
}

export function RatingSummary({ rating }: { rating?: Rating }) {
  if (!rating?.count) return <p className="text-sm text-slate-500">No reviews yet.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="text-center">
        <p className="text-4xl font-semibold text-navy-900">{rating.overall.toFixed(1)}</p>
        <Stars value={rating.overall} size={16} />
        <p className="text-xs text-slate-500">{rating.count} review{rating.count === 1 ? "" : "s"}</p>
      </div>
      <dl className="space-y-1.5 text-sm">
        {REVIEW_CRITERIA.map((c) => (
          <div key={c} className="grid grid-cols-[140px_1fr_32px] items-center gap-2">
            <dt className="text-slate-600">{CRITERION_LABEL[c]}</dt>
            <dd className="h-2 overflow-hidden rounded-full bg-slate-100">
              <span className="block h-full rounded-full bg-sun-400" style={{ width: `${((rating[c] ?? 0) / 5) * 100}%` }} />
            </dd>
            <dd className="text-right text-slate-700">{(rating[c] ?? 0).toFixed(1)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ReviewItem({ review, footer }: { review: Review; footer?: React.ReactNode }) {
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Stars value={review.overall} />
          <span className="text-sm font-medium text-slate-900">{review.customerName}</span>
        </span>
        <span className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>
      {review.comment && <p className="mt-2 text-sm whitespace-pre-line text-slate-700">{review.comment}</p>}
      {review.reply && (
        <div className="mt-2 rounded-lg bg-navy-50 px-3 py-2 text-sm">
          <p className="text-xs font-medium text-navy-800">Reply from the vendor</p>
          <p className="text-slate-700">{review.reply.body}</p>
        </div>
      )}
      {footer}
    </li>
  );
}

/** Public reviews for a listing (loaded on the client so the page can stay cached). */
export function ListingReviews({ slug }: { slug: string }) {
  const [data, setData] = useState<{ rating?: Rating; results: Review[] } | null>(null);
  useEffect(() => {
    api<{ rating?: Rating; results: Review[] }>(`/businesses/${slug}/reviews`)
      .then(setData)
      .catch(() => setData({ results: [] }));
  }, [slug]);
  if (!data) return <p className="text-sm text-slate-500">Loading reviews…</p>;
  return (
    <div>
      <RatingSummary rating={data.rating} />
      {data.results.length > 0 && <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">{data.results.map((r) => <ReviewItem key={r.id} review={r} />)}</ul>}
    </div>
  );
}

/** Rate a confirmed booking or completed order on the five criteria. */
export function ReviewForm({ target, onDone }: { target: { type: "BOOKING" | "ORDER"; id: string }; onDone: () => void }) {
  const { token } = useAuth();
  const [scores, setScores] = useState<Record<ReviewCriterion, number>>({ quality: 0, punctuality: 0, professionalism: 0, communication: 0, value: 0 });
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = REVIEW_CRITERIA.every((c) => scores[c] > 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/reviews", { method: "POST", token, body: { target, scores, comment } });
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-sun-300 bg-sun-50 p-5">
      <h2 className="font-medium text-navy-900">How did it go?</h2>
      {REVIEW_CRITERIA.map((c) => (
        <div key={c} className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-slate-700">{CRITERION_LABEL[c]}</span>
          <span className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onClick={() => setScores((s) => ({ ...s, [c]: n }))}
                className={`text-xl leading-none ${scores[c] >= n ? "text-sun-500" : "text-slate-300 hover:text-sun-300"}`}
              >
                ★
              </button>
            ))}
          </span>
        </div>
      ))}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={1500}
        placeholder="Tell others about your experience (optional)"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-500"
      />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={!ready || busy} className="rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
        {busy ? "Sending…" : "Post review"}
      </button>
    </form>
  );
}
