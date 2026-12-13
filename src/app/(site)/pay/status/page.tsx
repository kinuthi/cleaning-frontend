import { Suspense } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { PaymentStatus } from "./PaymentStatus";

export const metadata = { title: "Payment", robots: { index: false, follow: false } };

export default function PaymentStatusPage() {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-md px-4 py-16">
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          <PaymentStatus />
        </Suspense>
      </div>
    </RequireAuth>
  );
}
