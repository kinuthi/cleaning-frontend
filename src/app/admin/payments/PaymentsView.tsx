"use client";

import { useCallback, useEffect, useState } from "react";
import { Chips, Table } from "@/components/admin/adminUi";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDateTime, ksh } from "@/lib/catalog";

interface PaymentRow {
  id: string;
  reference: string;
  amount: number;
  method: string;
  provider: string;
  providerRef?: string;
  status: string;
  failureReason?: string;
  phone?: string;
  customer: { name?: string; email?: string } | null;
  targets: { type: string; id: string; amount: number }[];
  createdAt: string;
}
interface RefundRow {
  id: string;
  amount: number;
  reason?: string;
  phone?: string;
  status: string;
  reference?: string;
  target: { type: string; id: string };
  customer: { name?: string } | null;
  createdAt: string;
}

const tone = (s: string) =>
  s === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : s === "FAILED" || s === "CANCELLED" ? "bg-red-50 text-red-700" : "bg-sun-100 text-orange-800";

/** Payments received and refunds sent (plan 1.6). */
export function PaymentsView() {
  const { token } = useAuth();
  const [tab, setTab] = useState("payments");
  const [payments, setPayments] = useState<PaymentRow[] | null>(null);
  const [refunds, setRefunds] = useState<RefundRow[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<{ results: PaymentRow[] }>("/admin/payments", { token })
      .then(({ results }) => setPayments(results))
      .catch((e: Error) => setError(e.message));
    api<{ results: RefundRow[] }>("/admin/refunds", { token })
      .then(({ results }) => setRefunds(results))
      .catch((e: Error) => setError(e.message));
  }, [token]);
  useEffect(load, [load]);

  const complete = async (r: RefundRow) => {
    const ref = prompt(`Send ${ksh(r.amount)} to ${r.phone ?? "the customer"} by M-Pesa, then enter the M-Pesa transaction code:`);
    if (!ref?.trim()) return;
    try {
      await api(`/admin/refunds/${r.id}/complete`, { method: "POST", token, body: { reference: ref.trim() } });
      load();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const manual = refunds?.filter((r) => r.status === "PENDING_MANUAL").length ?? 0;
  return (
    <div className="space-y-4">
      <Chips
        value={tab}
        onChange={setTab}
        options={[
          ["payments", "Payments received"],
          ["refunds", `Refunds${manual ? ` (${manual} to send)` : ""}`],
        ]}
      />
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {tab === "payments" &&
        (!payments ? (
          <p className="text-slate-500">Loading…</p>
        ) : (
          <Table head={["Reference", "Customer", "For", "Amount", "Method", "Status"]} empty={payments.length === 0}>
            {payments.map((p) => (
              <tr key={p.id} className="align-top hover:bg-slate-50">
                <td className="px-5 py-3">
                  <span className="font-mono text-xs text-slate-900">{p.reference}</span>
                  <span className="block text-xs text-slate-500">{fmtDateTime(p.createdAt)}</span>
                  {p.providerRef && (
                    <span className="block text-xs text-slate-500">
                      {p.provider}: {p.providerRef}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-slate-700">
                  {p.customer?.name}
                  <span className="block text-xs text-slate-500">{p.phone}</span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-600">
                  {p.targets.map((t) => (
                    <span key={t.id} className="block">
                      {t.type.toLowerCase()} · {ksh(t.amount)}
                    </span>
                  ))}
                </td>
                <td className="px-5 py-3 font-medium text-slate-900">{ksh(p.amount)}</td>
                <td className="px-5 py-3 text-slate-700">{p.method === "MPESA" ? "M-Pesa" : "Card"}</td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone(p.status)}`}>{p.status.toLowerCase()}</span>
                  {p.failureReason && <span className="mt-1 block text-xs text-red-700">{p.failureReason}</span>}
                </td>
              </tr>
            ))}
          </Table>
        ))}
      {tab === "refunds" &&
        (!refunds ? (
          <p className="text-slate-500">Loading…</p>
        ) : (
          <>
            {manual > 0 && (
              <p className="rounded-lg bg-sun-50 px-3 py-2 text-sm text-orange-900">
                Automatic M-Pesa refunds aren&apos;t switched on yet (no PAYD payout endpoint). Send these by hand, then record the M-Pesa code.
              </p>
            )}
            <Table head={["Customer", "For", "Reason", "Amount", "Status", ""]} empty={refunds.length === 0}>
              {refunds.map((r) => (
                <tr key={r.id} className="align-top hover:bg-slate-50">
                  <td className="px-5 py-3 text-slate-700">
                    {r.customer?.name}
                    <span className="block text-xs text-slate-500">{r.phone}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {r.target.type.toLowerCase()}
                    <span className="block">{fmtDateTime(r.createdAt)}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{r.reason}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{ksh(r.amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone(r.status)}`}>{r.status === "PENDING_MANUAL" ? "to send" : r.status.toLowerCase()}</span>
                    {r.reference && <span className="mt-1 block font-mono text-xs text-slate-500">{r.reference}</span>}
                  </td>
                  <td className="px-5 py-3">
                    {r.status === "PENDING_MANUAL" && (
                      <button onClick={() => complete(r)} className="rounded-lg bg-navy-700 px-3 py-1.5 text-xs font-medium text-white">
                        Mark sent
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          </>
        ))}
    </div>
  );
}
