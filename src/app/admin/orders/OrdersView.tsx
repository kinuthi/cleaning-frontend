"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ResolveButton } from "@/components/admin/adminUi";
import { OrderItemRow, OrderStatusBadge } from "@/components/orders";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, ksh, ORDER_STATUS_META } from "@/lib/catalog";
import type { Order, OrderStatus } from "@/lib/types";

interface Data {
  key: string;
  orders: Order[];
  completed: { count: number; value: number; commission: number };
  error: string;
}

/** Monitor all product orders (PRD §10 Bookings / Payments / Commission). */
export function OrdersView() {
  const { token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = (params.get("status") ?? "") as OrderStatus | "";
  const q = params.get("q") ?? "";
  const key = `${status}|${q}`;
  const [data, setData] = useState<Data | null>(null);
  const [search, setSearch] = useState(q);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api<{ results: Order[]; completed: Data["completed"] }>(`/admin/orders?${p}`, { token })
      .then((r) => setData({ key, orders: r.results, completed: r.completed, error: "" }))
      .catch((e: Error) => setData({ key, orders: [], completed: { count: 0, value: 0, commission: 0 }, error: e.message }));
  }, [key, status, q, token]);
  useEffect(load, [load]);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const loading = !data || data.key !== key;

  return (
    <div className="space-y-5">
      {data && (
        <section className="grid gap-4 sm:grid-cols-3">
          <Tile label="Completed orders" value={String(data.completed.count)} />
          <Tile label="Completed order value" value={ksh(data.completed.value)} />
          <Tile label="Platform commission earned" value={ksh(data.completed.commission)} />
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select value={status} onChange={(e) => setParam("status", e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Status">
          <option value="">All statuses</option>
          {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s].label}
            </option>
          ))}
        </select>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", search.trim());
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order number or product…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-500 sm:w-72"
          />
        </form>
      </div>

      {data?.error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{data.error}</p>}
      {loading && <p className="text-slate-500">Loading…</p>}

      {!loading && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Vendor</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Commission</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No orders yet.
                  </td>
                </tr>
              )}
              {data.orders.map((o) => (
                <tr key={o.id} className="align-top hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <OrderItemRow order={o} />
                    {o.depositClaim?.kept ? (
                      <p className="mt-1 rounded bg-amber-50 px-2 py-1 text-xs text-amber-900">
                        Vendor kept {ksh(o.depositClaim.kept)} of deposit: {o.depositClaim.note}
                      </p>
                    ) : null}
                    {o.dispute?.reason && (
                      <p className="mt-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                        Dispute: {o.dispute.reason}
                        {o.dispute.resolution ? ` → ${o.dispute.resolution}` : ""}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500">
                      {o.number} · {fmtDate(o.createdAt)} · {o.fulfilment === "PICKUP" ? "Pickup" : `Delivery${o.delivery.city ? ` to ${o.delivery.city}` : ""}`}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {o.customer?.name}
                    <span className="block text-xs text-slate-500">{o.customer?.phone}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {o.vendor?.name}
                    <span className="block text-xs text-slate-500">{o.vendor?.phone}</span>
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">{ksh(o.amounts.total)}</td>
                  <td className="px-5 py-3 text-slate-700">{ksh(o.amounts.commission)}</td>
                  <td className="space-y-2 px-5 py-3">
                    <OrderStatusBadge status={o.status} kind={o.kind} />
                    {o.status === "DISPUTED" && (
                      <div>
                        <ResolveButton
                          path={`/admin/orders/${o.id}/resolve`}
                          paid={o.kind === "RENT_MACHINE" ? o.amounts.deposit : o.amounts.total - (o.amounts.refunded ?? 0)}
                          onDone={load}
                        />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-medium text-navy-900">{value}</p>
    </div>
  );
}
