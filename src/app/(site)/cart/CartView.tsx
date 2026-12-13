"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PayPanel } from "@/components/commerce/PayPanel";
import { LocationField } from "@/components/LocationField";
import { ErrorBox, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, ksh, PRODUCT_KIND_LABEL, RENTAL_UNIT_LABEL } from "@/lib/catalog";
import type { Cart, Order, UserLocation } from "@/lib/types";

export function CartView() {
  const { token, user } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [picked, setPicked] = useState<UserLocation | null>(null);
  const location = useMemo(() => picked ?? user?.location ?? { city: "" }, [picked, user?.location]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<{ orders: Order[]; total: number } | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (location.city) qs.set("city", location.city);
    if (location.address) qs.set("address", location.address);
    if (location.lat !== undefined && location.lng !== undefined) {
      qs.set("lat", String(location.lat));
      qs.set("lng", String(location.lng));
    }
    api<{ cart: Cart }>(`/cart?${qs}`, { token })
      .then(({ cart }) => setCart(cart))
      .catch((e: Error) => setError(e.message));
  }, [token, location]);
  useEffect(load, [load]);

  const change = async (itemId: string, body: unknown, method: "PATCH" | "DELETE") => {
    setError("");
    try {
      await api(`/cart/items/${itemId}`, { method, token, body: method === "PATCH" ? body : undefined });
      load();
      window.dispatchEvent(new Event("cart-changed"));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const checkout = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api<{ orders: Order[]; total: number }>("/cart/checkout", { method: "POST", token, body: { delivery: location, notes } });
      setPlaced(res);
      window.dispatchEvent(new Event("cart-changed"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-medium text-navy-900">Pay for {placed.orders.length} order{placed.orders.length === 1 ? "" : "s"}</h2>
        <ul className="space-y-1 text-sm text-slate-700">
          {placed.orders.map((o) => (
            <li key={o.id} className="flex justify-between gap-3">
              <span>
                {o.item.name} <span className="text-slate-500">({o.number})</span>
              </span>
              <span>{ksh(o.amounts.total)}</span>
            </li>
          ))}
        </ul>
        <PayPanel targets={placed.orders.map((o) => ({ type: "ORDER" as const, id: o.id }))} amount={placed.total} onPaid={() => router.push("/account/orders")} compact />
      </div>
    );
  }

  if (!cart) return error ? <ErrorBox message={error} /> : <p className="text-slate-500">Loading…</p>;
  if (cart.items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
        Your cart is empty.{" "}
        <Link href="/shop" className="font-medium text-navy-700 underline">
          Browse machines & supplies
        </Link>
      </div>
    );
  }

  const needsDelivery = cart.items.some((l) => l.fulfilment === "DELIVERY");
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <ul className="divide-y divide-slate-100 self-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {cart.items.map((l) => (
          <li key={l.id} className="space-y-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/p/${l.product.slug}`} className="flex min-w-0 items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-navy-50">
                  {l.product.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={l.product.photo} alt="" className="size-full object-cover" />
                  ) : (
                    <span aria-hidden>{l.product.kind === "DETERGENT" ? "🧴" : "🧹"}</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-slate-900">{l.product.name}</span>
                  <span className="block text-xs text-slate-500">
                    {PRODUCT_KIND_LABEL[l.product.kind]} · {l.product.vendor.name}
                  </span>
                </span>
              </Link>
              <span className="shrink-0 font-semibold text-navy-900">{ksh(l.quote.total)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              {l.rental ? (
                <span>
                  {l.rental.count} {l.rental.count === 1 ? RENTAL_UNIT_LABEL[l.rental.unit].one : RENTAL_UNIT_LABEL[l.rental.unit].many} from {fmtDate(l.rental.start)}
                </span>
              ) : (
                <label className="flex items-center gap-1.5">
                  Qty
                  <input
                    type="number"
                    min={1}
                    defaultValue={l.quantity}
                    onBlur={(e) => Number(e.target.value) !== l.quantity && change(l.id, { quantity: Math.max(1, Number(e.target.value) || 1) }, "PATCH")}
                    className="w-16 rounded border border-slate-300 px-2 py-1"
                  />
                </label>
              )}
              <select
                value={l.fulfilment}
                onChange={(e) => change(l.id, { fulfilment: e.target.value }, "PATCH")}
                className="rounded border border-slate-300 bg-white px-2 py-1"
              >
                {l.product.delivery.offered && <option value="DELIVERY">Delivery</option>}
                {l.product.delivery.pickup && <option value="PICKUP">Pickup</option>}
              </select>
              {l.quote.deposit > 0 && <span className="text-xs">incl. {ksh(l.quote.deposit)} refundable deposit</span>}
              <button onClick={() => change(l.id, null, "DELETE")} className="ml-auto text-xs font-medium text-red-700 hover:underline">
                Remove
              </button>
            </div>
            {l.quote.problems.map((p) => (
              <p key={p} className="text-xs text-red-700">
                {p}
              </p>
            ))}
          </li>
        ))}
      </ul>

      <aside className="space-y-4 self-start rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {needsDelivery && (
          <div>
            <p className="mb-1 text-sm font-medium text-slate-800">Deliver to</p>
            <LocationField value={location} onChange={setPicked} />
          </div>
        )}
        <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes for the vendors (optional)" />
        <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold text-navy-900">
          <span>Total</span>
          <span>{ksh(cart.total)}</span>
        </div>
        <ErrorBox message={error} />
        <button
          onClick={checkout}
          disabled={busy || !cart.ok || (needsDelivery && !location.city)}
          className="w-full rounded-lg bg-sun-400 py-3 font-semibold text-navy-950 shadow-sm hover:bg-sun-500 disabled:opacity-60"
        >
          {busy ? "Placing orders…" : "Checkout and pay"}
        </button>
        <p className="text-xs text-slate-500">Each vendor gets their own order. One payment covers them all.</p>
      </aside>
    </div>
  );
}
