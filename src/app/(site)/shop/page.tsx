import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "./ShopView";

export const metadata: Metadata = { title: "Rent or buy cleaning machines & supplies" };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading…</div>}>
      <ShopView />
    </Suspense>
  );
}
