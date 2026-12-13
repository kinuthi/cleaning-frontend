import { Suspense } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { BookingList } from "@/components/commerce/BookingViews";

export default function CustomerBookingsPage() {
  return (
    <RequireAuth>
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">My bookings</h1>
        <p className="mt-1 text-slate-600">Cleaning, laundry, steward and repair jobs you&apos;ve booked.</p>
        <div className="mt-6">
          <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
            <BookingList viewer="customer" />
          </Suspense>
        </div>
      </div>
    </RequireAuth>
  );
}
