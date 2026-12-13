"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ksh } from "@/lib/catalog";
import type { Payment } from "@/lib/types";

/** Where customers land after a card checkout: polls until the payment settles. */
export function PaymentStatus() {
  const ref = useSearchParams().get("ref") ?? "";
  const { token } = useAuth();
  const [p, setP] = useState<Payment | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stop = false;
    const tick = () =>
      api<{ payment: Payment }>(`/payments/${encodeURIComponent(ref)}`, { token })
        .then(({ payment }) => {
          if (stop) return;
          setP(payment);
          if (payment.status === "PENDING") setTimeout(tick, 3000);
        })
        .catch((e: Error) => setError(e.message));
    tick();
    return () => {
      stop = true;
    };
  }, [ref, token]);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!p) return <p className="text-slate-500">Checking your payment…</p>;
  const first = p.targets[0];
  const next = first ? (p.targets.length > 1 ? "/account/orders" : first.type === "BOOKING" ? `/account/bookings/${first.id}` : `/account/orders/${first.id}`) : "/account";

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      {p.status === "COMPLETED" ? (
        <>
          <p className="text-4xl">✅</p>
          <h1 className="text-xl font-medium text-navy-900">Payment received</h1>
          <p className="text-sm text-slate-600">{ksh(p.amount)} is held safely until the job or order is complete.</p>
        </>
      ) : p.status === "PENDING" ? (
        <>
          <p className="text-4xl">⏳</p>
          <h1 className="text-xl font-medium text-navy-900">Waiting for confirmation…</h1>
        </>
      ) : (
        <>
          <p className="text-4xl">⚠️</p>
          <h1 className="text-xl font-medium text-navy-900">Payment didn&apos;t go through</h1>
          <p className="text-sm text-slate-600">{p.failureReason ?? "You can try again from your booking or order."}</p>
        </>
      )}
      <Link href={next} className="inline-block rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white">
        Continue
      </Link>
    </div>
  );
}
