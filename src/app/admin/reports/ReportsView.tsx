"use client";

import { useEffect, useState } from "react";
import { Table, Tile } from "@/components/admin/adminUi";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ksh, PRODUCT_KIND_LABEL, VENDOR_TYPE_LABEL } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/links";
import type { Category, ProductKind, VendorType } from "@/lib/types";

interface Report {
  transactionValue: number;
  payments: number;
  commission: number;
  byCategory: { category: string; commission: number; value: number; jobs: number }[];
  byCity: { city: string; commission: number; jobs: number }[];
  topVendors: { vendorId: string; name?: string; vendorType?: VendorType; rating?: number; earned: number; jobs: number }[];
  refunds: { total: number; pendingManual: number };
  payouts: { total: number };
  pendingPayouts: { owed: number; vendors: number };
  perDay: { date: string; total: number; count: number }[];
}

const label = (c: string) => CATEGORY_LABEL[c as Category] ?? PRODUCT_KIND_LABEL[c as ProductKind] ?? c;
const isoDaysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

/** Business reports (PRD §10, plan 1.10). */
export function ReportsView() {
  const { token } = useAuth();
  const [from, setFrom] = useState(isoDaysAgo(30));
  const [to, setTo] = useState(isoDaysAgo(0));
  const [data, setData] = useState<{ key: string; r: Report } | null>(null);
  const [error, setError] = useState("");
  const key = `${from}|${to}`;

  useEffect(() => {
    api<Report>(`/admin/reports?from=${from}&to=${to}`, { token })
      .then((r) => setData({ key, r }))
      .catch((e: Error) => setError(e.message));
  }, [from, to, key, token]);

  const r = data?.r;
  const max = Math.max(1, ...(r?.perDay.map((d) => d.total) ?? [1]));

  const csv = () => {
    if (!r) return;
    const rows: (string | number)[][] = [["Type", "Jobs", "Value (KSh)", "Commission (KSh)"], ...r.byCategory.map((c) => [label(c.category), c.jobs, c.value, c.commission])];
    const blob = new Blob([rows.map((x) => x.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `revenue-${from}-to-${to}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">From</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">To</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2" />
        </label>
        <button onClick={csv} disabled={!r} className="rounded-lg border border-navy-200 px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 disabled:opacity-60">
          Download CSV
        </button>
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!r ? (
        <p className="text-slate-500">Loading…</p>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Tile label="Money collected" value={ksh(r.transactionValue)} hint={`${r.payments} payments`} />
            <Tile label="Commission earned" value={ksh(r.commission)} hint="On completed jobs and orders" />
            <Tile label="Refunded" value={ksh(r.refunds.total)} hint={r.refunds.pendingManual ? `${ksh(r.refunds.pendingManual)} still to send` : "Nothing waiting"} />
            <Tile label="Owed to vendors" value={ksh(r.pendingPayouts.owed)} hint={`${r.pendingPayouts.vendors} vendors · ${ksh(r.payouts.total)} paid out`} />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-medium text-navy-900">Payments per day</h2>
            {r.perDay.length === 0 ? (
              <p className="text-sm text-slate-500">No payments in this period.</p>
            ) : (
              <div className="flex h-40 items-end gap-1">
                {r.perDay.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.date}: ${ksh(d.total)} (${d.count})`}
                    className="flex-1 rounded-t bg-navy-600 hover:bg-sun-500"
                    style={{ height: `${Math.max(3, (d.total / max) * 100)}%` }}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="space-y-2">
              <h2 className="font-medium text-navy-900">Revenue by service / product type</h2>
              <Table head={["Type", "Jobs", "Value", "Commission"]} empty={r.byCategory.length === 0}>
                {r.byCategory.map((c) => (
                  <tr key={c.category}>
                    <td className="px-5 py-3 text-slate-900">{label(c.category)}</td>
                    <td className="px-5 py-3 text-slate-700">{c.jobs}</td>
                    <td className="px-5 py-3 text-slate-700">{ksh(c.value)}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{ksh(c.commission)}</td>
                  </tr>
                ))}
              </Table>
            </section>
            <section className="space-y-2">
              <h2 className="font-medium text-navy-900">By area</h2>
              <Table head={["Area", "Jobs", "Commission"]} empty={r.byCity.length === 0}>
                {r.byCity.map((c) => (
                  <tr key={c.city}>
                    <td className="px-5 py-3 text-slate-900">{c.city}</td>
                    <td className="px-5 py-3 text-slate-700">{c.jobs}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{ksh(c.commission)}</td>
                  </tr>
                ))}
              </Table>
            </section>
          </div>

          <section className="space-y-2">
            <h2 className="font-medium text-navy-900">Top vendors</h2>
            <Table head={["Vendor", "Type", "Rating", "Jobs", "Earned"]} empty={r.topVendors.length === 0}>
              {r.topVendors.map((v) => (
                <tr key={v.vendorId}>
                  <td className="px-5 py-3 font-medium text-slate-900">{v.name}</td>
                  <td className="px-5 py-3 text-slate-700">{v.vendorType ? VENDOR_TYPE_LABEL[v.vendorType] : "—"}</td>
                  <td className="px-5 py-3 text-slate-700">{v.rating ? `${v.rating.toFixed(1)} ★` : "—"}</td>
                  <td className="px-5 py-3 text-slate-700">{v.jobs}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{ksh(v.earned)}</td>
                </tr>
              ))}
            </Table>
          </section>
        </>
      )}
    </div>
  );
}
