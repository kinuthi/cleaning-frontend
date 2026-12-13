import Link from "next/link";
import { Suspense } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { BookingDetail } from "@/components/commerce/BookingViews";

export default function CustomerBookingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-10">
        <Link href="/account/bookings" className="text-sm font-medium text-navy-700 hover:underline">
          ← My bookings
        </Link>
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          {params.then(({ id }) => (
            <BookingDetail id={id} viewer="customer" />
          ))}
        </Suspense>
      </div>
    </RequireAuth>
  );
}
