import { Suspense } from "react";
import { PayoutsView } from "./PayoutsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <PayoutsView />
    </Suspense>
  );
}
