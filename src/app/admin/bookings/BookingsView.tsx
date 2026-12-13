"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ResolveButton, Table } from "@/components/admin/adminUi";
import { BookingStatusBadge, bookingSummary } from "@/components/commerce/BookingViews";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BOOKING_STATUS_META, fmtDay, ksh } from "@/lib/catalog";
import type { Booking, BookingStatus } from "@/lib/types";

/** All service bookings, with dispute resolution (plan 1.5, 1.6). */
export function BookingsView() {
  const { token } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "";
  const q = params.get("q") ?? "";
  const key = `${status}|${q}`;
  const [data, setData] = useState<{ key: string; list: Booking[] } | null>(null);
  const [search, setSearch] = useState(q);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api<{ results: Booking[] }>(`/admin/bookings?${p}`, { token })
      .then(({ results }) => setData({ key, list: results }))
      .catch((e: Error) => setError(e.message));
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select value={status} onChange={(e) => setParam("status", e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" aria-label="Status">
          <option value="">All statuses</option>
          {(Object.keys(BOOKING_STATUS_META) as BookingStatus[]).map((s) => (
            <option key={s} value={s}>
              {BOOKING_STATUS_META[s].label}
            </option>
          ))}
        </select>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam("q", search.trim());
          }}
        >
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Booking number or business…" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-72" />
        </form>
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : (
        <Table head={["Booking", "Customer", "Vendor", "Total", "Commission", "Status"]} empty={data.list.length === 0}>
          {data.list.map((b) => (
            <tr key={b.id} className="align-top hover:bg-slate-50">
              <td className="px-5 py-3">
                <Link href={`/b/${b.business.slug}`} target="_blank" className="font-medium text-slate-900 hover:underline">
                  {b.business.name}
                </Link>
                <p className="text-xs text-slate-600">{bookingSummary(b)}</p>
                <p className="text-xs text-slate-500">
                  {b.number} · {fmtDay(b.date)} {b.slot}
                  {b.city ? ` · ${b.city}` : ""}
                </p>
                {b.dispute?.reason && (
                  <p className="mt-1 rounded bg-red-50 px-2 py-1 text-xs text-red-700">
                    Dispute: {b.dispute.reason}
                    {b.dispute.resolution ? ` → ${b.dispute.resolution}` : ""}
                  </p>
                )}
              </td>
              <td className="px-5 py-3 text-slate-700">
                {b.customer?.name}
                <span className="block text-xs text-slate-500">{b.customer?.phone}</span>
              </td>
              <td className="px-5 py-3 text-slate-700">
                {b.vendor?.name}
                <span className="block text-xs text-slate-500">{b.vendor?.phone}</span>
              </td>
              <td className="px-5 py-3 font-medium text-slate-900">
                {ksh(b.amounts.total)}
                {!!b.amounts.refunded && <span className="block text-xs font-normal text-emerald-700">− {ksh(b.amounts.refunded)} refunded</span>}
              </td>
              <td className="px-5 py-3 text-slate-700">{ksh(b.amounts.commission)}</td>
              <td className="space-y-2 px-5 py-3">
                <BookingStatusBadge status={b.status} />
                {b.status === "DISPUTED" && (
                  <div>
                    <ResolveButton path={`/admin/bookings/${b.id}/resolve`} paid={b.amounts.total - (b.amounts.refunded ?? 0)} onDone={load} />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
