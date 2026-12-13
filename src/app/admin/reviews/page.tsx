import { Suspense } from "react";
import { ReviewsView } from "./ReviewsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ReviewsView />
    </Suspense>
  );
}
