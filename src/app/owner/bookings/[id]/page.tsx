import Link from "next/link";
import { Suspense } from "react";
import { BookingDetail } from "@/components/commerce/BookingViews";

export default function VendorBookingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <Link href="/owner/bookings" className="text-sm font-medium text-navy-700 hover:underline">
        ← All bookings
      </Link>
      <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
        {params.then(({ id }) => (
          <BookingDetail id={id} viewer="vendor" />
        ))}
      </Suspense>
    </div>
  );
}
