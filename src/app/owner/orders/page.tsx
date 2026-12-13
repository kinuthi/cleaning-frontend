import { Suspense } from "react";
import { OrderList } from "@/components/OrderViews";

export default function VendorOrdersPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
        <OrderList viewer="vendor" />
      </Suspense>
    </div>
  );
}
