"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useVendorSummary } from "@/components/dashboard/VendorShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PRODUCT_KIND_LABEL, priceLine } from "@/lib/catalog";
import type { OwnerProduct } from "@/lib/types";

export default function OwnerProductsPage() {
  const { token } = useAuth();
  const { refresh } = useVendorSummary();
  const [list, setList] = useState<OwnerProduct[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ results: OwnerProduct[] }>("/me/products", { token })
      .then(({ results }) => setList(results))
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const remove = async (p: OwnerProduct) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api(`/me/products/${p.id}`, { method: "DELETE", token });
      setList((l) => l?.filter((x) => x.id !== p.id) ?? null);
      refresh();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const updateStock = async (p: OwnerProduct, stock: number) => {
    try {
      const { product } = await api<{ product: OwnerProduct }>(`/me/products/${p.id}/stock`, { method: "PATCH", body: { stock }, token });
      setList((l) => l?.map((x) => (x.id === p.id ? { ...x, stock: product.stock } : x)) ?? null);
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600">Machines and supplies customers can order. New and edited products are reviewed before they go live.</p>
        <Link href="/owner/products/new" className="rounded-lg bg-sun-400 px-5 py-2.5 font-medium text-navy-950 hover:bg-sun-500">
          + Add a product
        </Link>
      </div>

      {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {list === null && !error && <p className="mt-6 text-slate-500">Loading…</p>}
      {list?.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-800">You haven&apos;t added any products yet.</p>
          <Link href="/owner/products/new" className="mt-3 inline-block text-navy-700 underline">
            Add your first product
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        {list?.map((p) => (
          <article key={p.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-navy-50 text-3xl">
              {p.photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photos[0]} alt="" className="size-full object-cover" />
              ) : (
                <span aria-hidden>{p.kind === "DETERGENT" ? "🧴" : "🧹"}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={p.status} />
                <span className="rounded-full bg-sun-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">{PRODUCT_KIND_LABEL[p.kind]}</span>
                <span className="text-xs text-slate-500">{p.category}</span>
              </div>
              <h2 className="mt-2 truncate text-lg font-medium text-slate-900">{p.name}</h2>
              <p className="text-sm text-slate-700">{priceLine(p)}</p>
              {p.status === "REJECTED" && p.rejectionReason && <p className="mt-1 text-sm text-red-700">Reason: {p.rejectionReason}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                {p.kind === "RENT_MACHINE" ? (
                  <span>{p.units} unit{p.units === 1 ? "" : "s"}</span>
                ) : (
                  <label className="flex items-center gap-2">
                    In stock
                    <input
                      type="number"
                      min={0}
                      defaultValue={p.stock}
                      onBlur={(e) => Number(e.target.value) !== p.stock && updateStock(p, Number(e.target.value))}
                      className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                      aria-label={`Stock for ${p.name}`}
                    />
                  </label>
                )}
                <Link href={`/owner/orders?product=${p.id}`} className="hover:text-navy-700">
                  {p.orders?.open ?? 0} open order{p.orders?.open === 1 ? "" : "s"} · {p.orders?.total ?? 0} total
                </Link>
              </div>
            </div>
            <div className="flex gap-2 self-start text-sm">
              {p.status === "APPROVED" && (
                <Link href={`/p/${p.slug}`} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                  View
                </Link>
              )}
              <Link href={`/owner/products/${p.id}`} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                Edit
              </Link>
              <button onClick={() => remove(p)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-50">
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
