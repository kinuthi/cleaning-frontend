import { Suspense } from "react";
import { BookingList } from "@/components/commerce/BookingViews";

export default function VendorBookingsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
        <BookingList viewer="vendor" />
      </Suspense>
    </div>
  );
}
