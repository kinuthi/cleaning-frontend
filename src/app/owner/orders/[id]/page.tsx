import { Suspense } from "react";
import { OrderDetailPage } from "./OrderDetailPage";

export default function VendorOrderPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      {params.then(({ id }) => (
        <OrderDetailPage id={id} />
      ))}
    </Suspense>
  );
}
