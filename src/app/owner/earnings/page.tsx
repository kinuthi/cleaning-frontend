"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, ksh } from "@/lib/catalog";
import type { Earnings } from "@/lib/types";

const KIND_LABEL: Record<string, string> = {
  VENDOR_EARNING: "Job payment (after commission)",
  PAYOUT: "Paid out to M-Pesa",
  ADJUSTMENT: "Adjustment",
};

export default function EarningsPage() {
  const { token } = useAuth();
  const [data, setData] = useState<Earnings | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Earnings>("/me/earnings", { token })
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  if (!data) return error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : <p className="text-slate-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Available balance" value={ksh(data.balance)} hint="Sent to your M-Pesa with the next payout" strong />
        <Stat label="Earned" value={ksh(data.earned)} hint="Your share of completed jobs" />
        <Stat label="Commission paid" value={ksh(data.commission)} hint="Platform fee on completed jobs" />
        <Stat label="Paid out" value={ksh(data.paidOut)} hint={`${data.payouts.filter((p) => p.status === "COMPLETED").length} payouts`} />
      </section>
      <p className="text-sm text-slate-600">
        Money from a job is released to your balance once the customer confirms it (or automatically 48 hours after you mark it done). Payouts go to the M-Pesa
        number on your <Link href="/owner/verification" className="font-medium text-navy-700 underline">verification page</Link>.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <h3 className="border-b border-slate-100 px-5 py-4 font-medium text-navy-900">Activity</h3>
          {data.lines.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No earnings yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {data.lines.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span>
                    <span className="block text-slate-900">{l.memo || KIND_LABEL[l.kind] || l.kind}</span>
                    <span className="block text-xs text-slate-500">
                      {fmtDate(l.createdAt)}
                      {l.target ? ` · ${l.target.type.toLowerCase()}` : ""}
                    </span>
                  </span>
                  <span className={`font-medium ${l.amount < 0 ? "text-slate-600" : "text-emerald-700"}`}>
                    {l.amount < 0 ? "−" : "+"} {ksh(Math.abs(l.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <h3 className="border-b border-slate-100 px-5 py-4 font-medium text-navy-900">Payouts</h3>
          {data.payouts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No payouts yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {data.payouts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span>
                    <span className="block text-slate-900">{ksh(p.amount)} to {p.phone ?? "M-Pesa"}</span>
                    <span className="block text-xs text-slate-500">
                      {fmtDate(p.completedAt ?? p.createdAt)}
                      {p.reference ? ` · ref ${p.reference}` : ""}
                    </span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : p.status === "FAILED" ? "bg-red-50 text-red-700" : "bg-sun-100 text-orange-800"}`}>
                    {p.status === "PENDING_MANUAL" ? "Processing" : p.status.toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, hint, strong }: { label: string; value: string; hint: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl border p-5 shadow-sm ${strong ? "border-navy-700 bg-navy-800 text-white" : "border-slate-200 bg-white"}`}>
      <p className={`text-sm ${strong ? "text-navy-100" : "text-slate-500"}`}>{label}</p>
      <p className={`mt-1 text-3xl font-medium ${strong ? "" : "text-navy-900"}`}>{value}</p>
      <p className={`mt-1 text-xs ${strong ? "text-navy-100" : "text-slate-500"}`}>{hint}</p>
    </div>
  );
}
