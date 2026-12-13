"use client";

import { useCallback, useEffect, useState } from "react";
import { Table, Tile } from "@/components/admin/adminUi";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDateTime, ksh, KYC_STATUS_META } from "@/lib/catalog";
import type { KycStatus } from "@/lib/types";

interface Data {
  balances: { vendorId: string; name?: string; payoutPhone?: string; kycStatus?: KycStatus; balance: number }[];
  payouts: {
    id: string;
    vendor: { id: string; name?: string };
    amount: number;
    phone?: string;
    status: string;
    reference?: string;
    failureReason?: string;
    createdAt: string;
    completedAt?: string;
  }[];
}

/** What each vendor is owed, and payouts sent (plan 1.6). */
export function PayoutsView() {
  const { token } = useAuth();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    api<Data>("/admin/payouts", { token })
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [token]);
  useEffect(load, [load]);

  const pay = async (v: Data["balances"][number]) => {
    const amount = prompt(`Pay ${v.name} how much? Balance ${ksh(v.balance)}, to ${v.payoutPhone ?? "their M-Pesa"}.`, String(v.balance));
    if (amount === null) return;
    setBusy(v.vendorId);
    try {
      await api("/admin/payouts", { method: "POST", token, body: { vendorId: v.vendorId, amount: Math.round(Number(amount)) } });
      load();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy("");
    }
  };
  const complete = async (p: Data["payouts"][number]) => {
    const ref = prompt(`Send ${ksh(p.amount)} to ${p.phone} by M-Pesa, then enter the transaction code:`);
    if (!ref?.trim()) return;
    try {
      await api(`/admin/payouts/${p.id}/complete`, { method: "POST", token, body: { reference: ref.trim() } });
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  if (!data) return error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : <p className="text-slate-500">Loading…</p>;
  const owed = data.balances.reduce((a, b) => a + b.balance, 0);
  const toSend = data.payouts.filter((p) => p.status === "PENDING_MANUAL");

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <Tile label="Owed to vendors" value={ksh(owed)} hint={`${data.balances.length} vendors with a balance`} />
        <Tile label="Payouts to send by hand" value={toSend.length} hint={ksh(toSend.reduce((a, p) => a + p.amount, 0))} />
        <Tile label="Paid out (recent)" value={ksh(data.payouts.filter((p) => p.status === "COMPLETED").reduce((a, p) => a + p.amount, 0))} />
      </section>

      <section className="space-y-2">
        <h2 className="font-medium text-navy-900">Balances</h2>
        <Table head={["Vendor", "Payout number", "Verification", "Balance", ""]} empty={data.balances.length === 0}>
          {data.balances.map((v) => (
            <tr key={v.vendorId} className="hover:bg-slate-50">
              <td className="px-5 py-3 font-medium text-slate-900">{v.name}</td>
              <td className="px-5 py-3 text-slate-700">{v.payoutPhone ?? "—"}</td>
              <td className="px-5 py-3">
                {v.kycStatus && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${KYC_STATUS_META[v.kycStatus].tone}`}>{KYC_STATUS_META[v.kycStatus].label}</span>}
              </td>
              <td className="px-5 py-3 font-medium text-slate-900">{ksh(v.balance)}</td>
              <td className="px-5 py-3">
                <button disabled={busy === v.vendorId} onClick={() => pay(v)} className="rounded-lg bg-navy-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60">
                  {busy === v.vendorId ? "Working…" : "Pay out"}
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium text-navy-900">Payouts</h2>
        <Table head={["Vendor", "To", "Amount", "Status", "When", ""]} empty={data.payouts.length === 0}>
          {data.payouts.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50">
              <td className="px-5 py-3 text-slate-900">{p.vendor.name}</td>
              <td className="px-5 py-3 text-slate-700">{p.phone}</td>
              <td className="px-5 py-3 font-medium text-slate-900">{ksh(p.amount)}</td>
              <td className="px-5 py-3 text-xs">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-medium ${
                    p.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : p.status === "FAILED" ? "bg-red-50 text-red-700" : "bg-sun-100 text-orange-800"
                  }`}
                >
                  {p.status === "PENDING_MANUAL" ? "to send" : p.status.toLowerCase()}
                </span>
                {p.reference && <span className="mt-1 block font-mono text-slate-500">{p.reference}</span>}
                {p.failureReason && <span className="mt-1 block text-red-700">{p.failureReason}</span>}
              </td>
              <td className="px-5 py-3 text-xs text-slate-500">{fmtDateTime(p.completedAt ?? p.createdAt)}</td>
              <td className="px-5 py-3">
                {p.status === "PENDING_MANUAL" && (
                  <button onClick={() => complete(p)} className="rounded-lg bg-navy-700 px-3 py-1.5 text-xs font-medium text-white">
                    Mark sent
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  );
}
