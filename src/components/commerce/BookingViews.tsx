"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { BOOKING_STATUS_META, fmtDate, fmtDateTime, fmtDay, ksh, PRICE_UNIT_LABEL } from "@/lib/catalog";
import { CATEGORY_LABEL, prettyPhone, telLink } from "@/lib/links";
import type { Booking, BookingStatus } from "@/lib/types";
import { MessageThread } from "./MessageThread";
import { PayPanel } from "./PayPanel";
import { ReviewForm } from "./Reviews";

export type BookingViewer = "customer" | "vendor";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const m = BOOKING_STATUS_META[status];
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${m.tone}`}>{m.label}</span>;
}

const base = (v: BookingViewer) => (v === "vendor" ? "/me/bookings" : "/bookings");
const href = (v: BookingViewer, id: string) => (v === "vendor" ? `/owner/bookings/${id}` : `/account/bookings/${id}`);

const TABS: Record<BookingViewer, [string, string][]> = {
  customer: [
    ["", "All"],
    ["PENDING_PAYMENT", "To pay"],
    ["PAID", "Awaiting vendor"],
    ["ACCEPTED", "Upcoming"],
    ["COMPLETED", "To confirm"],
    ["CONFIRMED", "Completed"],
    ["DISPUTED", "Disputed"],
    ["CANCELLED", "Cancelled"],
  ],
  vendor: [
    ["", "All"],
    ["PAID", "New requests"],
    ["ACCEPTED", "Upcoming"],
    ["IN_PROGRESS", "In progress"],
    ["COMPLETED", "Awaiting confirmation"],
    ["CONFIRMED", "Completed"],
    ["DISPUTED", "Disputed"],
    ["CANCELLED", "Cancelled"],
  ],
};

export const bookingSummary = (b: Pick<Booking, "items">) =>
  b.items.map((i) => (i.quantity > 1 || i.unit !== "JOB" ? `${i.name} × ${i.quantity} ${PRICE_UNIT_LABEL[i.unit].plural}` : i.name)).join(", ");

export function BookingList({ viewer }: { viewer: BookingViewer }) {
  const { token } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "";
  const [data, setData] = useState<{ status: string; list: Booking[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ results: Booking[] }>(`${base(viewer)}${status ? `?status=${status}` : ""}`, { token })
      .then(({ results }) => setData({ status, list: results }))
      .catch((e: Error) => setError(e.message));
  }, [token, status, viewer]);

  const loading = !data || data.status !== status;
  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto pb-1">
        {TABS[viewer].map(([value, label]) => (
          <button
            key={value}
            onClick={() => router.replace(value ? `${pathname}?status=${value}` : pathname)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${
              status === value ? "bg-navy-800 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && !error && <p className="text-slate-500">Loading…</p>}
      {!loading && data.list.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          No bookings here yet.{" "}
          {viewer === "customer" && (
            <Link href="/search?bookable=true" className="font-medium text-navy-700 underline">
              Find a cleaner to book
            </Link>
          )}
        </div>
      )}
      {!loading && data.list.length > 0 && (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {data.list.map((b) => (
            <li key={b.id}>
              <Link href={href(viewer, b.id)} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-navy-50 text-center leading-tight text-navy-800">
                    <span className="text-[10px] uppercase">{fmtDay(b.date).split(" ")[0]}</span>
                    <span className="block text-sm font-semibold">{b.date.slice(8)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900">{viewer === "customer" ? b.business.name : bookingSummary(b)}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {fmtDay(b.date)} at {b.slot} · {viewer === "customer" ? bookingSummary(b) : (b.city ?? CATEGORY_LABEL[b.category])}
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-4 text-sm">
                  <span className="font-medium text-slate-900">{ksh(viewer === "vendor" ? b.amounts.vendorAmount : b.amounts.total)}</span>
                  <BookingStatusBadge status={b.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Act = { action: string; label: string; tone: "primary" | "danger"; confirm?: string; ask?: string; required?: boolean };

function actionsFor(b: Booking, viewer: BookingViewer): Act[] {
  if (viewer === "vendor") {
    if (b.status === "PAID")
      return [
        { action: "accept", label: "Accept booking", tone: "primary" },
        { action: "reject", label: "Decline", tone: "danger", ask: "Reason for declining (the customer gets a full refund):" },
      ];
    if (b.status === "ACCEPTED") return [{ action: "start", label: "Start job", tone: "primary" }, { action: "complete", label: "Mark job done", tone: "primary", confirm: "Mark this job as done? The customer will be asked to confirm." }];
    if (b.status === "IN_PROGRESS") return [{ action: "complete", label: "Mark job done", tone: "primary", confirm: "Mark this job as done? The customer will be asked to confirm." }];
    return [];
  }
  const out: Act[] = [];
  if (b.status === "COMPLETED") {
    out.push({ action: "confirm", label: "Confirm job done", tone: "primary", confirm: "Confirm the work is done? Payment will be released to the vendor." });
    out.push({ action: "dispute", label: "Report a problem", tone: "danger", ask: "What went wrong? Our team will look into it and hold the payment.", required: true });
  }
  if (["PENDING_PAYMENT", "PAID", "ACCEPTED"].includes(b.status)) out.push({ action: "cancel", label: "Cancel booking", tone: "danger" });
  return out;
}

export function BookingDetail({ id, viewer }: { id: string; viewer: BookingViewer }) {
  const { token } = useAuth();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(() => {
    api<{ booking: Booking }>(`${base(viewer)}/${id}`, { token })
      .then(({ booking }) => setB(booking))
      .catch((e: Error) => setError(e.message));
  }, [id, token, viewer]);
  useEffect(load, [load]);

  const run = async (a: Act) => {
    if (!b) return;
    let note: string | undefined;
    if (a.action === "cancel") {
      const refund = b.refundIfCancelled ?? (b.paymentStatus === "UNPAID" ? 0 : b.amounts.total);
      const msg =
        b.paymentStatus === "UNPAID"
          ? "Cancel this booking?"
          : refund === b.amounts.total
            ? `Cancel this booking? You'll get a full refund of ${ksh(refund)}.`
            : `Cancel this booking? It's close to the start time, so you'll get ${ksh(refund)} back (the cancellation policy keeps the rest).`;
      if (!confirm(msg)) return;
    } else if (a.confirm && !confirm(a.confirm)) return;
    if (a.ask) {
      const r = prompt(a.ask);
      if (r === null) return;
      if (a.required && !r.trim()) return;
      note = r.trim() || undefined;
    }
    setBusy(a.action);
    setError("");
    try {
      await api(`${base(viewer)}/${id}/actions`, { method: "POST", token, body: { action: a.action, note } });
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  if (!b) return error ? <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : <p className="text-slate-500">Loading…</p>;

  const other = viewer === "vendor" ? b.customer : b.vendor;
  const actions = actionsFor(b, viewer);
  const a = b.amounts;
  const ended = ["CANCELLED", "REJECTED", "EXPIRED", "REFUNDED"].includes(b.status);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                Booking {b.number} · made {fmtDate(b.createdAt)}
              </p>
              <h2 className="mt-1 text-xl font-medium text-navy-900">
                {viewer === "customer" ? (
                  <Link href={`/b/${b.business.slug}`} className="hover:underline">
                    {b.business.name}
                  </Link>
                ) : (
                  bookingSummary(b)
                )}
              </h2>
              <p className="mt-1 font-medium text-slate-800">
                {fmtDay(b.date)} at {b.slot}
                {b.durationMinutes ? <span className="font-normal text-slate-500"> · about {Math.round(b.durationMinutes / 6) / 10} h</span> : null}
              </p>
            </div>
            <BookingStatusBadge status={b.status} />
          </div>
          {b.rejectionReason && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Declined: {b.rejectionReason}</p>}
          {b.cancelReason && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">Cancelled: {b.cancelReason}</p>}
          {b.dispute?.reason && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Problem reported: {b.dispute.reason}
              {b.dispute.resolution ? <span className="block text-slate-700">Resolution: {b.dispute.resolution}</span> : <span className="block text-slate-600">Our team is reviewing this. Payment is on hold.</span>}
            </p>
          )}
          {b.status === "COMPLETED" && viewer === "customer" && (
            <p className="mt-3 rounded-lg bg-sun-50 px-3 py-2 text-sm text-orange-900">
              The vendor marked this job as done. Please confirm, or report a problem. If you do nothing, payment is released automatically after 48 hours.
            </p>
          )}
          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {actions.map((x) => (
                <button
                  key={x.action}
                  onClick={() => run(x)}
                  disabled={!!busy}
                  className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${
                    x.tone === "primary" ? "bg-navy-700 text-white hover:bg-navy-800" : "border border-red-200 text-red-700 hover:bg-red-50"
                  }`}
                >
                  {busy === x.action ? "Working…" : x.label}
                </button>
              ))}
            </div>
          )}
        </section>

        {viewer === "customer" && b.status === "PENDING_PAYMENT" && (
          <section className="rounded-xl border border-sun-300 bg-white p-5 shadow-sm">
            <h2 className="font-medium text-navy-900">Pay to confirm your booking</h2>
            <p className="mt-1 mb-3 text-sm text-slate-600">
              The time is held for you until {fmtDateTime(b.expiresAt)}. The vendor is notified once you pay.
            </p>
            <PayPanel targets={[{ type: "BOOKING", id: b.id }]} amount={a.total} onPaid={load} compact />
          </section>
        )}

        {viewer === "customer" && b.status === "CONFIRMED" && !b.reviewId && <ReviewForm target={{ type: "BOOKING", id: b.id }} onDone={load} />}

        <section className="grid gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium tracking-wide text-slate-500 uppercase">Services</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {b.items.map((i) => (
                <li key={i.offering} className="flex justify-between gap-3">
                  <span className="text-slate-700">
                    {i.name}
                    <span className="block text-xs text-slate-500">
                      {i.quantity} × {ksh(i.price)} {PRICE_UNIT_LABEL[i.unit].per}
                    </span>
                  </span>
                  <span className="text-slate-900">{ksh(i.total)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-navy-900">
                <span>Total</span>
                <span>{ksh(a.total)}</span>
              </li>
              {!!a.refunded && (
                <li className="flex justify-between text-emerald-700">
                  <span>Refunded</span>
                  <span>− {ksh(a.refunded)}</span>
                </li>
              )}
              {viewer === "vendor" && (
                <>
                  <li className="flex justify-between text-slate-500">
                    <span>Platform commission ({Math.round(a.commissionRate * 100)}%)</span>
                    <span>− {ksh(a.commission)}</span>
                  </li>
                  <li className="flex justify-between font-medium text-emerald-700">
                    <span>You receive</span>
                    <span>{ksh(a.vendorAmount)}</span>
                  </li>
                </>
              )}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium tracking-wide text-slate-500 uppercase">Where</h3>
            <p className="mt-3 text-sm font-medium text-slate-900">{b.address ?? (viewer === "vendor" ? "Shared once the customer pays" : "—")}</p>
            {b.city && <p className="text-sm text-slate-600">{b.city}</p>}
            {b.lat !== undefined && b.lng !== undefined && (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-navy-700 hover:underline">
                Directions →
              </a>
            )}
            {b.notes && (
              <>
                <h3 className="mt-4 text-sm font-medium tracking-wide text-slate-500 uppercase">Notes</h3>
                <p className="mt-1 text-sm whitespace-pre-line text-slate-700">{b.notes}</p>
              </>
            )}
            <p className="mt-4 text-xs text-slate-500">Payment: {b.paymentStatus.toLowerCase().replace("_", " ")}</p>
          </div>
        </section>

        {!["PENDING_PAYMENT", "EXPIRED"].includes(b.status) && (
          <MessageThread type="booking" id={b.id} canSend={!ended} locked={!b.contactUnlocked} />
        )}
      </div>

      <aside className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-medium tracking-wide text-slate-500 uppercase">{viewer === "vendor" ? "Customer" : "Vendor"}</h3>
          <p className="mt-2 font-medium text-slate-900">{other?.name ?? "—"}</p>
          {b.contactUnlocked && other?.phone ? (
            <a href={telLink(other.phone)} className="mt-1 block text-sm font-medium text-navy-700 hover:underline">
              {prettyPhone(other.phone)}
            </a>
          ) : (
            <p className="mt-1 text-sm text-slate-500">{ended ? "Contacts aren't shared for this booking." : "Phone numbers are shared once the booking is paid."}</p>
          )}
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-medium tracking-wide text-slate-500 uppercase">History</h3>
          <ol className="space-y-2 text-sm">
            {b.history.map((h, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-navy-400" />
                <span>
                  <span className="font-medium text-slate-900">{BOOKING_STATUS_META[h.status].label}</span>
                  <span className="block text-xs text-slate-500">
                    {fmtDateTime(h.at)}
                    {h.note ? ` · ${h.note}` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}
