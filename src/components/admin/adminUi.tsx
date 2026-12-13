"use client";

import { useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ksh } from "@/lib/catalog";

export function Tile({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-medium text-navy-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Table({ head, children, empty, colSpan }: { head: string[]; children: ReactNode; empty?: boolean; colSpan?: number }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-5 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {empty ? (
            <tr>
              <td colSpan={colSpan ?? head.length} className="px-5 py-10 text-center text-slate-500">
                Nothing here.
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Chips({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${value === v ? "bg-navy-800 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Settle a dispute: the admin chooses how much goes back to the customer; the rest is released to the vendor. */
export function ResolveButton({ path, paid, onDone }: { path: string; paid: number; onDone: () => void }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    const amount = prompt(`Refund how much to the customer? (0 – ${ksh(paid)}). The rest goes to the vendor.`, "0");
    if (amount === null) return;
    const refundAmount = Math.max(0, Math.min(paid, Math.round(Number(amount) || 0)));
    const note = prompt("Decision note (sent to both sides):");
    if (note === null) return;
    setBusy(true);
    try {
      await api(path, { method: "POST", token, body: { refundAmount, note: note || undefined } });
      onDone();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button onClick={go} disabled={busy} className="rounded-lg bg-navy-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-60">
      {busy ? "Working…" : "Resolve dispute"}
    </button>
  );
}
