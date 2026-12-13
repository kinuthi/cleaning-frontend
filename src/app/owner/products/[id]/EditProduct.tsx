"use client";

import { useEffect, useState } from "react";
import { ProductForm } from "@/components/ProductForm";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { OwnerProduct } from "@/lib/types";

export function EditProduct({ id }: { id: string }) {
  const { token } = useAuth();
  const [product, setProduct] = useState<OwnerProduct | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ product: OwnerProduct }>(`/me/products/${id}`, { token })
      .then(({ product }) => setProduct(product))
      .catch((e: Error) => setError(e.message));
  }, [id, token]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <p className="mb-6 text-slate-600">Changes are re-checked by our team before going live. Stock can be changed from the products list without a review.</p>
      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {!product && !error && <p className="text-slate-500">Loading…</p>}
      {product && <ProductForm product={product} />}
    </div>
  );
}
