"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/** Stand-in for the card checkout page when PAYD isn't configured (development only). */
export function FakeCheckout() {
  const ref = useSearchParams().get("ref") ?? "";
  const { token } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = async (outcome: "COMPLETED" | "FAILED") => {
    setBusy(true);
    try {
      await api(`/payments/${encodeURIComponent(ref)}/simulate`, { method: "POST", token, body: { outcome } });
      router.replace(`/pay/status?ref=${encodeURIComponent(ref)}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <p className="text-xs font-medium tracking-wide text-orange-700 uppercase">Test mode</p>
      <h1 className="text-xl font-medium text-navy-900">Card payment</h1>
      <p className="text-sm text-slate-600">
        Online payments aren&apos;t connected yet, so this page stands in for the card form. Payment {ref}.
      </p>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="grid gap-2">
        <button disabled={busy} onClick={() => finish("COMPLETED")} className="rounded-lg bg-sun-400 py-3 font-semibold text-navy-950 disabled:opacity-60">
          Pay successfully
        </button>
        <button disabled={busy} onClick={() => finish("FAILED")} className="rounded-lg border border-slate-300 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-60">
          Simulate a declined card
        </button>
      </div>
    </div>
  );
}
