"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PRODUCT_KIND_LABEL, priceLine } from "@/lib/catalog";
import { prettyPhone } from "@/lib/links";
import { useNotifications } from "@/lib/notifications";
import type { ListingStatus, OwnerProduct, ProductKind } from "@/lib/types";

const TABS: { value: ListingStatus | ""; label: string }[] = [
  { value: "PENDING", label: "Pending review" },
  { value: "APPROVED", label: "Live" },
  { value: "REJECTED", label: "Rejected" },
  { value: "", label: "All" },
];

export function ProductsView() {
  const { token } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = (params.get("status") ?? "PENDING") as ListingStatus | "";
  const kind = (params.get("kind") ?? "") as ProductKind | "";
  const key = `${status}|${kind}`;
  const [data, setData] = useState<{ key: string; list: OwnerProduct[]; error: string } | null>(null);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (kind) p.set("kind", kind);
    api<{ results: OwnerProduct[] }>(`/admin/products?${p}`, { token })
      .then(({ results }) => setData({ key, list: results, error: "" }))
      .catch((e: Error) => setData({ key, list: [], error: e.message }));
  }, [key, status, kind, token]);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(k, v);
    if (!next.get("kind")) next.delete("kind");
    router.replace(`${pathname}?${next}`, { scroll: false });
  };

  const moderate = async (p: OwnerProduct, patch: Record<string, unknown>, message: string) => {
    setBusy(p.id);
    try {
      const { product } = await api<{ product: OwnerProduct }>(`/admin/products/${p.id}`, { method: "PATCH", body: patch, token });
      setData(
        (d) =>
          d && {
            ...d,
            list: !status || product.status === status ? d.list.map((x) => (x.id === p.id ? product : x)) : d.list.filter((x) => x.id !== p.id),
          },
      );
      toast({ title: message, message: p.name, tone: "success" });
    } catch (e) {
      toast({ title: "Action failed", message: (e as Error).message, tone: "error" });
    } finally {
      setBusy("");
    }
  };

  const loading = !data || data.key !== key;
  const btn = "rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setParam("status", t.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${status === t.value ? "bg-navy-800 text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <select value={kind} onChange={(e) => setParam("kind", e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Product type">
          <option value="">All product types</option>
          {(Object.keys(PRODUCT_KIND_LABEL) as ProductKind[]).map((k) => (
            <option key={k} value={k}>
              {PRODUCT_KIND_LABEL[k]}
            </option>
          ))}
        </select>
      </div>

      {data?.error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{data.error}</p>}
      {loading && <p className="text-slate-500">Loading…</p>}
      {!loading && data.list.length === 0 && !data.error && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No products here.</p>
      )}

      <div className="grid gap-4">
        {!loading &&
          data.list.map((p) => (
            <article key={p.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 gap-4">
                  <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-navy-50 text-2xl">
                    {p.photos[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photos[0]} alt="" className="size-full object-cover" />
                    ) : (
                      <span aria-hidden>{p.kind === "DETERGENT" ? "🧴" : "🧹"}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={p.status} />
                      <span className="rounded-full bg-sun-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">{PRODUCT_KIND_LABEL[p.kind]}</span>
                      <span className="text-xs text-slate-500">{p.category}</span>
                    </div>
                    <h3 className="mt-1 font-medium text-slate-900">{p.name}</h3>
                    <p className="text-sm text-slate-700">{priceLine(p)}</p>
                    <p className="text-xs text-slate-500">
                      {p.address}
                      {p.city ? `, ${p.city}` : ""}
                    </p>
                    {p.owner && (
                      <p className="mt-1 text-xs text-slate-500">
                        Vendor: {p.owner.name} · {p.owner.email}
                        {p.owner.phone ? ` · ${prettyPhone(p.owner.phone)}` : ""}
                      </p>
                    )}
                    {p.rejectionReason && <p className="mt-1 text-xs text-red-700">Rejected: {p.rejectionReason}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.status === "APPROVED" && (
                    <Link href={`/p/${p.slug}`} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}>
                      View
                    </Link>
                  )}
                  {p.status !== "APPROVED" && (
                    <button disabled={busy === p.id} onClick={() => moderate(p, { status: "APPROVED" }, "Product approved")} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>
                      Approve
                    </button>
                  )}
                  {p.status !== "REJECTED" && (
                    <button
                      disabled={busy === p.id}
                      onClick={() => {
                        const reason = prompt(`Reason for rejecting "${p.name}" (the vendor will see this):`, "");
                        if (reason !== null) moderate(p, { status: "REJECTED", rejectionReason: reason }, "Product rejected");
                      }}
                      className={`${btn} border border-red-200 text-red-700 hover:bg-red-50`}
                    >
                      Reject
                    </button>
                  )}
                  <button
                    disabled={busy === p.id}
                    onClick={() => moderate(p, { featured: !p.featured }, p.featured ? "Removed from featured" : "Product featured")}
                    className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}
                  >
                    {p.featured ? "Unfeature" : "Feature"}
                  </button>
                </div>
              </div>
              {(p.description || p.specs.length > 0) && (
                <details className="mt-3 text-sm text-slate-600">
                  <summary className="cursor-pointer text-navy-700">Details</summary>
                  {p.description && <p className="mt-2 whitespace-pre-line">{p.description}</p>}
                  {p.specs.length > 0 && <p className="mt-2">{p.specs.join(" · ")}</p>}
                  {p.rentalTerms && <p className="mt-2 whitespace-pre-line">Terms: {p.rentalTerms}</p>}
                </details>
              )}
            </article>
          ))}
      </div>
    </div>
  );
}
