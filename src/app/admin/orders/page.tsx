import { Suspense } from "react";
import { OrdersView } from "./OrdersView";

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <OrdersView />
    </Suspense>
  );
}
