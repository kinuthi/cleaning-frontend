import { Suspense } from "react";
import { ProductsView } from "./ProductsView";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <ProductsView />
    </Suspense>
  );
}
