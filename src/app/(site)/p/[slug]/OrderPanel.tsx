"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LocationField } from "@/components/LocationField";
import { ErrorBox, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, ksh, RENTAL_UNIT_LABEL } from "@/lib/catalog";
import { useNotifications } from "@/lib/notifications";
import type { Fulfilment, Order, Product, Quote, RentalUnit, UserLocation } from "@/lib/types";

const tomorrow = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
};

/** Choose quantity or rental period, delivery or pickup, see the live quote, then order (PRD §7.1, §7.2). */
export function OrderPanel({ product }: { product: Product }) {
  const { user, token } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const rental = product.kind === "RENT_MACHINE";
  const units = (["DAY", "WEEK", "MONTH"] as RentalUnit[]).filter((u) => product.rates[u.toLowerCase() as "day"]);

  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState<RentalUnit>(units[0] ?? "DAY");
  const [count, setCount] = useState(1);
  const [start, setStart] = useState(tomorrow());
  const [fulfilment, setFulfilment] = useState<Fulfilment>(product.delivery.offered ? "DELIVERY" : "PICKUP");
  // Until the customer picks a place, default to their saved account location.
  const [picked, setLocation] = useState<UserLocation | null>(null);
  const saved = user?.location;
  const location = useMemo(() => picked ?? saved ?? { city: "" }, [picked, saved]);
  const [notes, setNotes] = useState("");
  const [agreed, setAgreed] = useState(!rental || !product.rentalTerms);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const body = useMemo(
    () => ({
      quantity,
      fulfilment,
      rental: rental ? { unit, count, start } : undefined,
      delivery: fulfilment === "DELIVERY" ? location : undefined,
    }),
    [quantity, fulfilment, rental, unit, count, start, location],
  );

  // Live quote: price, delivery fee and availability, refreshed as choices change.
  useEffect(() => {
    const t = setTimeout(() => {
      api<{ quote: Quote }>(`/products/${product.id}/quote`, { method: "POST", body })
        .then(({ quote }) => {
          setQuote(quote);
          setQuoteError("");
        })
        .catch((e: Error) => setQuoteError(e.message));
    }, 300);
    return () => clearTimeout(t);
  }, [product.id, body]);

  const place = async () => {
    setBusy(true);
    setError("");
    try {
      const { order } = await api<{ order: Order }>("/orders", { method: "POST", token, body: { ...body, productId: product.id, notes } });
      router.push(`/account/orders/${order.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const addToCart = async () => {
    setBusy(true);
    setError("");
    try {
      await api("/cart/items", { method: "POST", token, body: { productId: product.id, quantity, fulfilment, rental: body.rental } });
      toast({ title: "Added to cart", message: `${product.name} is in your cart.`, tone: "success" });
      window.dispatchEvent(new Event("cart-changed"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const soldOut = !rental && product.stock < 1;
  const isOwn = user && product.vendor?.id === user.id;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-medium text-navy-900">{rental ? "Rent this machine" : "Order"}</h2>

      {rental ? (
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 block text-sm">
            <span className="mb-1 block font-medium text-slate-800">Start date</span>
            <input type="date" min={tomorrow()} value={start} onChange={(e) => setStart(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-800">For</span>
            <input type="number" min={1} max={365} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-800">&nbsp;</span>
            <select value={unit} onChange={(e) => setUnit(e.target.value as RentalUnit)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
              {units.map((u) => (
                <option key={u} value={u}>
                  {count === 1 ? RENTAL_UNIT_LABEL[u].one : RENTAL_UNIT_LABEL[u].many}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-800">Quantity {product.unit ? `(${product.unit} each)` : ""}</span>
          <input
            type="number"
            min={1}
            max={Math.max(1, product.stock)}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            disabled={soldOut}
          />
          <span className="mt-1 block text-xs text-slate-500">{soldOut ? "Out of stock" : `${product.stock} in stock`}</span>
        </label>
      )}

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-slate-800">How do you want it?</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["DELIVERY", "PICKUP"] as Fulfilment[]).map((f) => {
            const available = f === "DELIVERY" ? product.delivery.offered : product.delivery.pickup;
            return (
              <button
                key={f}
                type="button"
                disabled={!available}
                onClick={() => setFulfilment(f)}
                aria-pressed={fulfilment === f}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  fulfilment === f ? "border-navy-600 bg-navy-50 text-navy-900 ring-1 ring-navy-600" : "border-slate-200 text-slate-700"
                }`}
              >
                {f === "DELIVERY" ? "Delivery" : "Pickup"}
                {!available && <span className="block text-[11px] font-normal">Not offered</span>}
              </button>
            );
          })}
        </div>
      </fieldset>

      {fulfilment === "DELIVERY" && (
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-800">Delivery location</span>
          <LocationField value={location} onChange={setLocation} />
          {product.delivery.perKm > 0 && location.lat === undefined && (
            <p className="mt-1 text-xs text-orange-700">This vendor charges per km. Use your exact location to see the fee.</p>
          )}
        </div>
      )}

      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-800">Notes for the vendor (optional)</span>
        <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate code, best time to deliver…" />
      </label>

      {/* Quote */}
      <div className="rounded-lg bg-navy-50 p-4 text-sm">
        {quoteError && <p className="text-red-700">{quoteError}</p>}
        {!quote && !quoteError && <p className="text-slate-500">Working out the price…</p>}
        {quote && (
          <dl className="space-y-1.5">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">
                {rental && quote.rental
                  ? `${ksh(quote.unitPrice)} × ${quote.rental.count} ${quote.rental.count === 1 ? RENTAL_UNIT_LABEL[quote.rental.unit].one : RENTAL_UNIT_LABEL[quote.rental.unit].many}`
                  : `${ksh(quote.unitPrice)} × ${quote.quantity}`}
              </dt>
              <dd>{ksh(quote.subtotal)}</dd>
            </div>
            {quote.fulfilment === "DELIVERY" && (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-600">Delivery{quote.distanceKm !== undefined ? ` (${quote.distanceKm} km)` : ""}</dt>
                <dd>{ksh(quote.deliveryFee)}</dd>
              </div>
            )}
            {quote.deposit > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-600">Refundable deposit</dt>
                <dd>{ksh(quote.deposit)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3 border-t border-navy-100 pt-2 text-base font-semibold text-navy-900">
              <dt>Total</dt>
              <dd>{ksh(quote.total)}</dd>
            </div>
            {rental && quote.rental ? (
              <p className="pt-1 text-xs text-slate-600">
                {fmtDate(quote.rental.start)} – {fmtDate(quote.rental.end)} ·{" "}
                {quote.rental.available > 0 ? <span className="text-emerald-700">Available</span> : <span className="text-red-700">Booked</span>}
              </p>
            ) : (
              quote.estimatedDate && quote.fulfilment === "DELIVERY" && <p className="pt-1 text-xs text-slate-600">Estimated delivery: {fmtDate(quote.estimatedDate)}</p>
            )}
            {quote.problems.map((p) => (
              <p key={p} className="text-xs text-red-700">
                {p}
              </p>
            ))}
          </dl>
        )}
      </div>

      {rental && product.rentalTerms && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-4 accent-navy-700" />
          <span>I agree to the rental terms below.</span>
        </label>
      )}

      <ErrorBox message={error} />
      {isOwn ? (
        <p className="text-sm text-slate-500">This is your product.</p>
      ) : user?.role === "ADMIN" ? (
        <p className="text-sm text-slate-500">Admins can&apos;t place orders.</p>
      ) : user ? (
        <div className="grid gap-2">
          <button
            onClick={place}
            disabled={busy || !quote?.ok || !agreed || soldOut}
            className="w-full rounded-lg bg-sun-400 py-3 font-semibold text-navy-950 shadow-sm hover:bg-sun-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Working…" : `${rental ? "Rent now" : "Buy now"}${quote?.ok ? ` · ${ksh(quote.total)}` : ""}`}
          </button>
          <button
            onClick={addToCart}
            disabled={busy || !quote?.ok || !agreed || soldOut}
            className="w-full rounded-lg border border-navy-200 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Add to cart
          </button>
        </div>
      ) : (
        <Link
          href={`/login?next=${encodeURIComponent(`/p/${product.slug}`)}`}
          className="block w-full rounded-lg bg-sun-400 py-3 text-center font-medium text-navy-950 shadow-sm hover:bg-sun-500"
        >
          Log in to order
        </Link>
      )}
      <p className="text-xs text-slate-500">
        🔒 You pay by M-Pesa or card on the next step. Your money is held safely until you receive the item{rental ? " and the deposit comes back after the return" : ""}.
      </p>
    </div>
  );
}
