import { Suspense } from "react";
import { BookingsView } from "./BookingsView";

export default function Page() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <BookingsView />
    </Suspense>
  );
}
