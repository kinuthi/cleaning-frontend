import { Suspense } from "react";
import { ListingsView } from "./ListingsView";

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ListingsView />
    </Suspense>
  );
}
