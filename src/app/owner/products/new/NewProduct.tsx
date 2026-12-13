"use client";

import { useSearchParams } from "next/navigation";
import { ProductForm } from "@/components/ProductForm";
import type { ProductKind } from "@/lib/types";

export function NewProduct() {
  const kind = useSearchParams().get("kind") as ProductKind | null;
  return (
    <div className="mx-auto w-full max-w-3xl">
      <ProductForm initialKind={kind ?? undefined} />
    </div>
  );
}
