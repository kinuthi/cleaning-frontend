import { Suspense } from "react";
import { ReportsView } from "./ReportsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ReportsView />
    </Suspense>
  );
}
