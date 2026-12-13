import { Suspense } from "react";
import { PaymentsView } from "./PaymentsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <PaymentsView />
    </Suspense>
  );
}
