import { Suspense } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { FakeCheckout } from "./FakeCheckout";

export const metadata = { title: "Test card payment", robots: { index: false, follow: false } };

export default function FakePayPage() {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-md px-4 py-16">
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          <FakeCheckout />
        </Suspense>
      </div>
    </RequireAuth>
  );
}
