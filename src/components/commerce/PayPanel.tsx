"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ksh } from "@/lib/catalog";
import type { Payment, PaymentTarget } from "@/lib/types";
import { Input } from "../ui";

/**
 * Pay for one or more bookings/orders with M-Pesa (STK push, then we poll) or card (redirect).
 * Money is held by the platform until the job is confirmed (escrow).
 */
export function PayPanel({
  targets,
  amount,
  onPaid,
  compact = false,
}: {
  targets: PaymentTarget[];
  amount: number;
  onPaid: () => void;
  compact?: boolean;
}) {
  const { token, user } = useAuth();
  const [method, setMethod] = useState<"MPESA" | "CARD">("MPESA");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const paidRef = useRef(onPaid);
  useEffect(() => {
    paidRef.current = onPaid;
  }, [onPaid]);

  // Poll while the customer approves the prompt on their phone.
  useEffect(() => {
    if (!payment || payment.status !== "PENDING") return;
    const t = setInterval(() => {
      api<{ payment: Payment }>(`/payments/${payment.reference}`, { token })
        .then(({ payment: p }) => {
          setPayment(p);
          if (p.status === "COMPLETED") paidRef.current();
        })
        .catch(() => {});
    }, 3000);
    return () => clearInterval(t);
  }, [payment, token]);

  const start = async () => {
    setBusy(true);
    setError("");
    try {
      const { payment: p } = await api<{ payment: Payment }>("/payments", {
        method: "POST",
        token,
        body: { targets: targets.map(({ type, id }) => ({ type, id })), method, phone: method === "MPESA" ? phone : undefined },
      });
      if (method === "CARD" && p.checkoutUrl) {
        window.location.href = p.checkoutUrl;
        return;
      }
      setPayment(p);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (payment?.status === "PENDING") {
    return (
      <div className="rounded-xl border border-navy-100 bg-navy-50 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium text-navy-900">
          <span className="size-3 animate-ping rounded-full bg-sun-500" /> Check your phone
        </p>
        <p className="mt-1 text-slate-700">
          Enter your M-Pesa PIN to pay <b>{ksh(payment.amount)}</b>. This page updates on its own.
        </p>
        {payment.provider === "fake" && (
          <p className="mt-2 text-xs text-slate-500">Test mode: the payment completes by itself in a few seconds.</p>
        )}
        <button onClick={() => setPayment(null)} className="mt-3 text-xs font-medium text-navy-700 underline">
          Didn&apos;t get a prompt? Try again
        </button>
      </div>
    );
  }
  if (payment?.status === "COMPLETED") {
    return <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">✓ Payment received. Thank you!</p>;
  }

  return (
    <div className={compact ? "space-y-3" : "space-y-3 rounded-xl border border-slate-200 bg-white p-4"}>
      {payment?.status === "FAILED" && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          Payment didn&apos;t go through{payment.failureReason ? `: ${payment.failureReason}` : ""}. You can try again.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 text-sm">
        {(["MPESA", "CARD"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            className={`rounded-lg px-3 py-2 font-medium ring-1 ${method === m ? "bg-navy-800 text-white ring-navy-800" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50"}`}
          >
            {m === "MPESA" ? "M-Pesa" : "Card"}
          </button>
        ))}
      </div>
      {method === "MPESA" && (
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-800">M-Pesa phone number</span>
          <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678" />
        </label>
      )}
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button
        type="button"
        onClick={start}
        disabled={busy || (method === "MPESA" && phone.replace(/\D/g, "").length < 9)}
        className="w-full rounded-lg bg-sun-400 px-4 py-3 font-semibold text-navy-950 shadow-sm hover:bg-sun-500 disabled:opacity-60"
      >
        {busy ? "Starting…" : `Pay ${ksh(amount)}`}
      </button>
      <p className="text-xs text-slate-500">
        🔒 Your money is held safely and only released to the vendor after the job is done.
      </p>
    </div>
  );
}
