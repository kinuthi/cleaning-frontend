import { fmtDate, ksh, ORDER_STATUS_META, PRODUCT_KIND_LABEL, RENTAL_UNIT_LABEL } from "@/lib/catalog";
import type { Order, OrderStatus } from "@/lib/types";

export function OrderStatusBadge({ status, kind }: { status: OrderStatus; kind?: Order["kind"] }) {
  const meta = ORDER_STATUS_META[status];
  const label = status === "DELIVERED" && kind === "RENT_MACHINE" ? "On rent" : meta.label;
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.tone}`}>{label}</span>;
}

/** "3 × 5 L" or "2 weeks from 12 Jan 2027". */
export function orderWhat(o: Pick<Order, "kind" | "quantity" | "rental" | "item">) {
  if (o.kind === "RENT_MACHINE" && o.rental) {
    const u = RENTAL_UNIT_LABEL[o.rental.unit];
    return `${o.rental.count} ${o.rental.count === 1 ? u.one : u.many}, ${fmtDate(o.rental.start)} – ${fmtDate(o.rental.end)}`;
  }
  return `Qty ${o.quantity}${o.item.unit ? ` × ${o.item.unit}` : ""}`;
}

export function OrderItemRow({ order }: { order: Order }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-navy-50 text-navy-700">
        {order.item.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={order.item.photo} alt="" className="size-full object-cover" />
        ) : (
          <span className="text-lg" aria-hidden>
            {order.kind === "DETERGENT" ? "🧴" : "🧹"}
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-slate-900">{order.item.name}</span>
        <span className="block truncate text-xs text-slate-500">
          {PRODUCT_KIND_LABEL[order.kind]} · {orderWhat(order)}
        </span>
      </span>
    </div>
  );
}

/** Price breakdown. `vendorView` adds the commission and payout lines. */
export function AmountsTable({ order, vendorView = false }: { order: Pick<Order, "amounts" | "kind"> & Partial<Order>; vendorView?: boolean }) {
  const a = order.amounts;
  const rows: [string, number, string?][] = [
    [order.kind === "RENT_MACHINE" ? "Rental" : "Items", a.subtotal],
    ["Delivery", a.deliveryFee],
  ];
  if (a.deposit) rows.push(["Refundable deposit", a.deposit]);
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-slate-600">{label}</dt>
          <dd className="text-slate-900">{ksh(value)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 font-semibold">
        <dt className="text-navy-900">Total</dt>
        <dd className="text-navy-900">{ksh(a.total)}</dd>
      </div>
      {!!a.refunded && (
        <div className="flex justify-between gap-4 text-emerald-700">
          <dt>Refunded</dt>
          <dd>− {ksh(a.refunded)}</dd>
        </div>
      )}
      {vendorView && (
        <>
          <div className="flex justify-between gap-4 text-slate-500">
            <dt>Platform commission ({Math.round(a.commissionRate * 100)}% of {order.kind === "RENT_MACHINE" ? "rental" : "items"})</dt>
            <dd>− {ksh(a.commission)}</dd>
          </div>
          <div className="flex justify-between gap-4 font-medium text-emerald-700">
            <dt>You receive</dt>
            <dd>{ksh(a.vendorAmount)}</dd>
          </div>
        </>
      )}
    </dl>
  );
}

const STEPS_SALE: OrderStatus[] = ["AWAITING_PAYMENT", "PENDING", "ACCEPTED", "DISPATCHED", "DELIVERED", "COMPLETED"];
const ENDED: OrderStatus[] = ["REJECTED", "CANCELLED", "EXPIRED", "REFUNDED"];

/** Progress tracker (PRD §5 "Track orders"). */
export function OrderTimeline({ order }: { order: Order }) {
  const ended = ENDED.includes(order.status) || order.status === "DISPUTED" || order.status === "DEPOSIT_REVIEW";
  const reached = new Map(order.history.map((h) => [h.status, h.at]));
  const labels: Record<string, string> = {
    AWAITING_PAYMENT: "Order placed",
    PENDING: "Paid",
    ACCEPTED: "Accepted by vendor",
    DISPATCHED: order.fulfilment === "PICKUP" ? "Ready for pickup" : "Dispatched",
    DELIVERED: order.kind === "RENT_MACHINE" ? "Delivered · on rent" : "Delivered",
    COMPLETED: order.kind === "RENT_MACHINE" ? "Returned" : "Received",
  };
  const steps = ended ? [...STEPS_SALE.filter((s) => reached.has(s)), order.status] : STEPS_SALE;
  const currentIndex = steps.indexOf(order.status);

  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const done = i <= currentIndex;
        const bad = ENDED.includes(s) || s === "DISPUTED";
        return (
          <li key={s} className="flex items-start gap-3">
            <span
              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                bad ? "bg-red-500 text-white" : done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
              }`}
              aria-hidden
            >
              {bad ? "✕" : done ? "✓" : i + 1}
            </span>
            <span className="text-sm">
              <span className={`block font-medium ${done ? "text-slate-900" : "text-slate-400"}`}>
                {labels[s] ?? ORDER_STATUS_META[s].label}
              </span>
              {reached.get(s) && <span className="block text-xs text-slate-500">{new Date(reached.get(s)!).toLocaleString("en-KE")}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
