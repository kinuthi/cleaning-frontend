import { Suspense } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { OrderList } from "@/components/OrderViews";

export default function CustomerOrdersPage() {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">My orders</h1>
        <p className="mt-1 text-slate-600">Machine rentals, machine purchases and supplies you&apos;ve ordered.</p>
        <div className="mt-6">
          <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
            <OrderList viewer="customer" />
          </Suspense>
        </div>
      </div>
    </RequireAuth>
  );
}
