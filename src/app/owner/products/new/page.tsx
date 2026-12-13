import { Suspense } from "react";
import { NewProduct } from "./NewProduct";

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <NewProduct />
    </Suspense>
  );
}
