"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, ksh } from "@/lib/catalog";
import { prettyPhone, telLink } from "@/lib/links";
import type { Order, OrderStatus } from "@/lib/types";
import { AmountsTable, OrderItemRow, OrderStatusBadge, OrderTimeline } from "./orders";
import { MessageThread } from "./commerce/MessageThread";
import { PayPanel } from "./commerce/PayPanel";
import { ReviewForm } from "./commerce/Reviews";
import { fmtDateTime } from "@/lib/catalog";

type Viewer = "customer" | "vendor";

const TABS: [string, string][] = [
  ["", "All"],
  ["AWAITING_PAYMENT", "To pay"],
  ["PENDING", "Awaiting acceptance"],
  ["ACCEPTED", "Accepted"],
  ["DISPATCHED", "On the way"],
  ["DELIVERED", "Delivered / on rent"],
  ["DEPOSIT_REVIEW", "Deposit claims"],
  ["DISPUTED", "Disputed"],
  ["COMPLETED", "Completed"],
  ["REJECTED", "Declined"],
  ["CANCELLED", "Cancelled"],
];

const endpoint = (viewer: Viewer) => (viewer === "vendor" ? "/me/vendor-orders" : "/orders");
const detailHref = (viewer: Viewer, id: string) => (viewer === "vendor" ? `/owner/orders/${id}` : `/account/orders/${id}`);

/** Order list with status tabs (?status=), for vendors and customers. */
export function OrderList({ viewer }: { viewer: Viewer }) {
  const { token } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "";
  const product = params.get("product") ?? "";
  const key = `${status}|${product}`;
  const [data, setData] = useState<{ key: string; orders: Order[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const qs = new URLSearchParams();
    if (status) qs.set("status", status);
    if (product && viewer === "vendor") qs.set("product", product);
    api<{ results: Order[] }>(`${endpoint(viewer)}${qs.size ? `?${qs}` : ""}`, { token })
      .then(({ results }) => setData({ key, orders: results }))
      .catch((e: Error) => setError(e.message));
  }, [token, status, product, key, viewer]);

  const loading = !data || data.key !== key;

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto pb-1">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => {
              const qs = new URLSearchParams(params.toString());
              if (value) qs.set("status", value);
              else qs.delete("status");
              router.replace(`${pathname}${qs.size ? `?${qs}` : ""}`);
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${
              status === value ? "bg-navy-800 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {product && viewer === "vendor" && (
        <p className="text-sm text-slate-600">
          Showing orders for one product.{" "}
          <Link href="/owner/orders" className="font-medium text-navy-700 hover:underline">
            Show all
          </Link>
        </p>
      )}

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && !error && <p className="text-slate-500">Loading…</p>}
      {!loading && data.orders.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          {viewer === "customer" ? (
            <>
              No orders here yet.{" "}
              <Link href="/shop" className="font-medium text-navy-700 underline">
                Browse machines & supplies
              </Link>
            </>
          ) : (
            "No orders here yet."
          )}
        </div>
      )}
      {!loading && data.orders.length > 0 && (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {data.orders.map((o) => (
            <li key={o.id}>
              <Link href={detailHref(viewer, o.id)} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50">
                <OrderItemRow order={o} />
                <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="text-slate-500">
                    {o.number} · {fmtDate(o.createdAt)}
                    {viewer === "vendor" && o.delivery.city ? ` · ${o.delivery.city}` : ""}
                  </span>
                  <span className="font-medium text-slate-900">{ksh(o.amounts.total)}</span>
                  <OrderStatusBadge status={o.status} kind={o.kind} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Action = { action: string; label: string; tone: "primary" | "danger" | "plain"; confirm?: string; askReason?: boolean; ask?: string; required?: boolean; deposit?: boolean };

function actionsFor(order: Order, viewer: Viewer): Action[] {
  const rental = order.kind === "RENT_MACHINE";
  const s: OrderStatus = order.status;
  if (viewer === "vendor") {
    if (s === "PENDING")
      return [
        { action: "accept", label: rental ? "Accept rental" : "Accept order", tone: "primary" },
        { action: "reject", label: "Decline", tone: "danger", askReason: true },
      ];
    if (s === "ACCEPTED") return [{ action: "dispatch", label: order.fulfilment === "PICKUP" ? "Mark ready for pickup" : "Mark dispatched", tone: "primary" }];
    if (s === "DISPATCHED") return [{ action: "deliver", label: order.fulfilment === "PICKUP" ? "Mark collected" : "Mark delivered", tone: "primary" }];
    if (s === "DELIVERED" && rental) return [{ action: "confirm_return", label: "Confirm machine returned", tone: "primary", deposit: true }];
    return [];
  }
  const out: Action[] = [];
  if ((s === "DISPATCHED" || s === "DELIVERED") && !order.receivedAt)
    out.push({ action: "confirm_receipt", label: rental ? "I received the machine" : "I received my order", tone: "primary" });
  if (s === "DEPOSIT_REVIEW") {
    out.push({ action: "accept_deposit", label: "Accept the deduction", tone: "primary", confirm: "Accept the vendor's deposit claim? The rest of your deposit is refunded." });
    out.push({ action: "dispute", label: "Dispute it", tone: "danger", ask: "Why do you disagree? Our team will decide.", required: true });
  }
  if (s === "DELIVERED" && !rental && order.receivedAt === undefined) {
    out.push({ action: "dispute", label: "Report a problem", tone: "danger", ask: "What's wrong with the order? Payment is held while our team checks.", required: true });
  }
  if (s === "AWAITING_PAYMENT" || s === "PENDING" || s === "ACCEPTED")
    out.push({ action: "cancel", label: "Cancel order", tone: "danger", confirm: s === "AWAITING_PAYMENT" ? "Cancel this order?" : "Cancel this order? You'll get a full refund." });
  return out;
}

/** Order detail with timeline, amounts, contacts and the actions the viewer may take. */
export function OrderDetail({ id, viewer }: { id: string; viewer: Viewer }) {
  const { token } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    api<{ order: Order }>(`${endpoint(viewer)}/${id}`, { token })
      .then(({ order }) => setOrder(order))
      .catch((e: Error) => setError(e.message));
  }, [id, token, viewer]);
  useEffect(load, [load]);

  const run = async (a: Action) => {
    if (a.confirm && !confirm(a.confirm)) return;
    let note: string | undefined;
    let depositKept: number | undefined;
    if (a.askReason) {
      const reason = prompt("Reason for declining (the customer gets a full refund):");
      if (reason === null) return;
      note = reason.trim() || undefined;
    }
    if (a.ask) {
      const r = prompt(a.ask);
      if (r === null || (a.required && !r.trim())) return;
      note = r.trim() || undefined;
    }
    if (a.deposit && order) {
      const kept = prompt(`Machine back in good condition? Enter 0 to refund the full deposit (${ksh(order.amounts.deposit)}), or the amount you want to keep for damage or missing parts:`, "0");
      if (kept === null) return;
      depositKept = Math.max(0, Math.min(order.amounts.deposit, Math.round(Number(kept) || 0)));
      if (depositKept > 0) {
        const why = prompt("What is the deduction for? The customer sees this and can dispute it.");
        if (!why?.trim()) return;
        note = why.trim();
      }
    }
    setBusy(a.action);
    setError("");
    try {
      const res = await api<{ order: Order }>(`${endpoint(viewer)}/${id}/actions`, { method: "POST", token, body: { action: a.action, note, depositKept } });
      setOrder(res.order);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  if (!order) return error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : <p className="text-slate-500">Loading…</p>;

  const other = viewer === "vendor" ? order.customer : order.vendor;
  const actions = actionsFor(order, viewer);
  const rental = order.kind === "RENT_MACHINE";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                Order {order.number} · placed {fmtDate(order.createdAt)}
              </p>
              <div className="mt-2">
                <OrderItemRow order={order} />
              </div>
            </div>
            <OrderStatusBadge status={order.status} kind={order.kind} />
          </div>
          {order.rejectionReason && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Reason: {order.rejectionReason}</p>}
          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {actions.map((a) => (
                <button
                  key={a.action}
                  onClick={() => run(a)}
                  disabled={!!busy}
                  className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${
                    a.tone === "primary"
                      ? "bg-navy-700 text-white hover:bg-navy-800"
                      : a.tone === "danger"
                        ? "border border-red-200 text-red-700 hover:bg-red-50"
                        : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {busy === a.action ? "Working…" : a.label}
                </button>
              ))}
            </div>
          )}
          {order.depositClaim?.kept ? (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Deposit claim: the vendor kept {ksh(order.depositClaim.kept)} of the {ksh(order.amounts.deposit)} deposit. Reason: {order.depositClaim.note}
              {order.status === "DEPOSIT_REVIEW" && viewer === "customer" && <span className="block text-xs">If you don&apos;t respond, the claim is accepted automatically after a few days.</span>}
            </p>
          ) : null}
          {order.dispute?.reason && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Dispute: {order.dispute.reason}
              <span className="block text-slate-700">{order.dispute.resolution ? `Resolution: ${order.dispute.resolution}` : "Our team is reviewing this. Payment is on hold."}</span>
            </p>
          )}
          {viewer === "customer" && order.receivedAt && rental && order.status === "DELIVERED" && (
            <p className="mt-3 text-sm text-slate-600">You confirmed receipt on {fmtDate(order.receivedAt)}. The rental completes when the vendor confirms the machine is back.</p>
          )}
        </section>

        {viewer === "customer" && order.status === "AWAITING_PAYMENT" && (
          <section className="rounded-xl border border-sun-300 bg-white p-5 shadow-sm">
            <h2 className="font-medium text-navy-900">Pay to send your order</h2>
            <p className="mt-1 mb-3 text-sm text-slate-600">
              The vendor sees your order once it&apos;s paid. {order.expiresAt ? `Unpaid orders are cancelled at ${fmtDateTime(order.expiresAt)}.` : ""}
            </p>
            <PayPanel targets={[{ type: "ORDER", id: order.id }]} amount={order.amounts.total} onPaid={load} compact />
          </section>
        )}
        {viewer === "customer" && order.status === "COMPLETED" && !order.reviewId && <ReviewForm target={{ type: "ORDER", id: order.id }} onDone={load} />}

        <section className="grid gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <div>
            <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">{order.fulfilment === "PICKUP" ? "Pickup" : "Delivery"}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {rental && order.rental && (
                <Row label="Rental period" value={`${fmtDate(order.rental.start)} – ${fmtDate(order.rental.end)}`} />
              )}
              {order.fulfilment === "DELIVERY" ? (
                <>
                  <Row
                    label="Deliver to"
                    value={order.delivery.address || order.delivery.city || (viewer === "vendor" ? "Shared once you accept" : "—")}
                  />
                  {order.delivery.address && order.delivery.city && <Row label="Area" value={order.delivery.city} />}
                  {order.delivery.distanceKm !== undefined && <Row label="Distance" value={`${order.delivery.distanceKm} km`} />}
                  {!rental && <Row label="Estimated delivery" value={fmtDate(order.delivery.estimatedDate)} />}
                </>
              ) : (
                <Row label="Collect from" value={viewer === "customer" ? "The vendor's address (shared once accepted)" : "Your address"} />
              )}
              {order.notes && <Row label="Notes" value={order.notes} />}
            </dl>
          </div>
          <div>
            <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">Amount</h2>
            <div className="mt-3">
              <AmountsTable order={order} vendorView={viewer === "vendor"} />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Payment: {order.paymentStatus === "UNPAID" ? "not paid yet" : order.paymentStatus.toLowerCase().replace("_", " ")}
              {order.paymentStatus === "PAID" && order.status !== "COMPLETED" ? " · held until the order is complete" : ""}
            </p>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">{viewer === "vendor" ? "Customer" : "Vendor"}</h2>
          <p className="mt-2 font-medium text-slate-900">{other?.name ?? "—"}</p>
          {order.contactUnlocked && other?.phone ? (
            <div className="mt-2 space-y-1 text-sm">
              <a href={telLink(other.phone)} className="block font-medium text-navy-700 hover:underline">
                {prettyPhone(other.phone)}
              </a>
              {other.email && (
                <a href={`mailto:${other.email}`} className="block text-navy-700 hover:underline">
                  {other.email}
                </a>
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              {["REJECTED", "CANCELLED", "EXPIRED"].includes(order.status)
                ? "Contact details aren't shared for this order."
                : "Phone numbers are shared once the order is paid."}
            </p>
          )}
        </section>
        {!["AWAITING_PAYMENT", "EXPIRED"].includes(order.status) && (
          <MessageThread type="order" id={order.id} canSend={!["REJECTED", "CANCELLED", "REFUNDED"].includes(order.status)} locked={!order.contactUnlocked} />
        )}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-medium tracking-wide text-slate-500 uppercase">Progress</h2>
          <OrderTimeline order={order} />
        </section>
        {viewer === "customer" && order.item.slug && (
          <Link href={`/p/${order.item.slug}`} className="block text-center text-sm font-medium text-navy-700 hover:underline">
            View product page
          </Link>
        )}
      </aside>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium break-words text-slate-900">{value}</dd>
    </div>
  );
}
