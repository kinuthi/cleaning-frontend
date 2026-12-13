"use client";

import Link from "next/link";
import { OrderDetail } from "@/components/OrderViews";

export function OrderDetailPage({ id }: { id: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <Link href="/owner/orders" className="text-sm font-medium text-navy-700 hover:underline">
        ← All orders
      </Link>
      <OrderDetail id={id} viewer="vendor" />
    </div>
  );
}
