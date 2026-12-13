"use client";

import Link from "next/link";
import { useVendorSummary } from "@/components/dashboard/VendorShell";
import { OrderItemRow, OrderStatusBadge } from "@/components/orders";
import { useAuth } from "@/lib/auth";
import { fmtDay, ksh, KYC_STATUS_META, VENDOR_TYPE_LABEL } from "@/lib/catalog";
import { BookingStatusBadge, bookingSummary } from "@/components/commerce/BookingViews";
import type { VendorInsights } from "@/lib/types";

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const { summary } = useVendorSummary();

  if (!summary) return <p className="text-slate-500">Loading…</p>;

  const sellsServices = !summary.vendorType || summary.offers.services.length > 0;
  const sellsProducts = !summary.vendorType || summary.offers.products.length > 0;
  const sum = (o: Partial<Record<string, number>>) => Object.values(o).reduce<number>((a, b) => a + (b ?? 0), 0);
  const openOrders = (summary.orders.PENDING ?? 0) + (summary.orders.ACCEPTED ?? 0) + (summary.orders.DISPATCHED ?? 0) + (summary.orders.DELIVERED ?? 0);
  const nothingYet = sum(summary.listings) + sum(summary.products) === 0;
  const kyc = summary.kyc;
  const newBookings = summary.bookings?.PAID ?? 0;
  const upcoming = (summary.bookings?.ACCEPTED ?? 0) + (summary.bookings?.IN_PROGRESS ?? 0);

  return (
    <div className="space-y-6">
      {kyc && kyc.status !== "APPROVED" && (
        <Link
          href="/owner/verification"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm shadow-sm ${kyc.status === "SUBMITTED" ? "border-navy-200 bg-navy-50" : "border-sun-300 bg-sun-50"}`}
        >
          <span>
            <span className="block font-medium text-navy-900">
              {kyc.status === "SUBMITTED"
                ? "Your documents are being reviewed"
                : kyc.status === "REJECTED"
                  ? "Your verification needs changes"
                  : kyc.status === "SUSPENDED"
                    ? "Your account is suspended"
                    : "Get verified to take paid bookings and orders"}
            </span>
            <span className="block text-slate-600">
              {kyc.status === "REJECTED" && kyc.rejectionReason
                ? kyc.rejectionReason
                : kyc.status === "SUBMITTED"
                  ? "We'll notify you when it's done."
                  : "Upload your documents and M-Pesa payout number. Customers can't book or pay you until you're verified."}
            </span>
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${KYC_STATUS_META[kyc.status].tone}`}>{KYC_STATUS_META[kyc.status].label}</span>
        </Link>
      )}
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm text-navy-100">{summary.vendorType ? VENDOR_TYPE_LABEL[summary.vendorType] : "Vendor"}</p>
        <h2 className="mt-1 text-2xl font-medium">Welcome back, {user?.name.split(" ")[0]}</h2>
        {nothingYet ? (
          <>
            <p className="mt-2 max-w-xl text-navy-100">
              You haven&apos;t listed anything yet. Add your first {sellsProducts && !sellsServices ? "product" : "listing"} so customers nearby can find you.
            </p>
            <Link
              href={sellsProducts && !sellsServices ? "/owner/products/new" : "/owner/new"}
              className="mt-4 inline-block rounded-lg bg-sun-400 px-4 py-2 text-sm font-medium text-navy-950 hover:bg-sun-500"
            >
              Get started
            </Link>
          </>
        ) : newBookings ? (
          <>
            <p className="mt-2 text-navy-100">
              {newBookings} new booking{newBookings === 1 ? " is" : "s are"} paid and waiting for you to accept.
            </p>
            <Link href="/owner/bookings?status=PAID" className="mt-4 inline-block rounded-lg bg-sun-400 px-4 py-2 text-sm font-medium text-navy-950 hover:bg-sun-500">
              Review bookings
            </Link>
          </>
        ) : summary.orders.PENDING ? (
          <>
            <p className="mt-2 text-navy-100">
              {summary.orders.PENDING} order{summary.orders.PENDING === 1 ? " is" : "s are"} waiting for you to accept.
            </p>
            <Link href="/owner/orders?status=PENDING" className="mt-4 inline-block rounded-lg bg-sun-400 px-4 py-2 text-sm font-medium text-navy-950 hover:bg-sun-500">
              Review orders
            </Link>
          </>
        ) : (
          <p className="mt-2 text-navy-100">You&apos;re all caught up.</p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {sellsServices && (
          <>
            <Kpi label="Live service listings" value={summary.listings.APPROVED ?? 0} hint={`${summary.listings.PENDING ?? 0} in review`} href="/owner/listings" />
            <Kpi label="Upcoming bookings" value={upcoming} hint={`${newBookings} new · ${(summary.bookings?.CONFIRMED ?? 0) + (summary.bookings?.REVIEWED ?? 0)} completed`} href="/owner/bookings" />
          </>
        )}
        {sellsProducts && (
          <>
            <Kpi label="Live products" value={summary.products.APPROVED ?? 0} hint={`${summary.products.PENDING ?? 0} in review`} href="/owner/products" />
            <Kpi label="Open orders" value={openOrders} hint={`${summary.orders.COMPLETED ?? 0} completed`} href="/owner/orders" />
          </>
        )}
        <Kpi label="Balance" value={ksh(summary.earnings.balance)} hint={`${ksh(summary.earnings.net)} earned after ${ksh(summary.earnings.commission)} commission`} href="/owner/earnings" />
        <Kpi
          label="Rating"
          value={summary.rating?.count ? `${summary.rating.overall.toFixed(1)} ★` : "—"}
          hint={`${summary.rating?.count ?? 0} review${summary.rating?.count === 1 ? "" : "s"}`}
          href="/owner/reviews"
        />
      </section>

      {summary.insights && <Insights insights={summary.insights} sellsServices={sellsServices} />}

      {sellsServices && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="font-medium text-navy-900">Upcoming bookings</h3>
            <Link href="/owner/bookings" className="text-sm font-medium text-navy-700 hover:underline">
              View all
            </Link>
          </div>
          {(summary.upcomingBookings ?? []).length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No upcoming bookings. Add priced services to your listing so customers can book you.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.upcomingBookings.map((b) => (
                <li key={b.id}>
                  <Link href={`/owner/bookings/${b.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">{bookingSummary(b)}</span>
                      <span className="block text-xs text-slate-500">
                        {fmtDay(b.date)} at {b.slot}
                        {b.city ? ` · ${b.city}` : ""}
                      </span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="text-sm font-medium text-slate-900">{ksh(b.amounts.vendorAmount)}</span>
                      <BookingStatusBadge status={b.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {sellsProducts && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="font-medium text-navy-900">Recent orders</h3>
            <Link href="/owner/orders" className="text-sm font-medium text-navy-700 hover:underline">
              View all
            </Link>
          </div>
          {summary.recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">No orders yet. They&apos;ll show here when customers order your products.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentOrders.map((o) => (
                <li key={o.id}>
                  <Link href={`/owner/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                    <OrderItemRow order={o} />
                    <span className="flex items-center gap-3">
                      <span className="text-sm font-medium text-slate-900">{ksh(o.amounts.total)}</span>
                      <OrderStatusBadge status={o.status} kind={o.kind} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function Kpi({ label, value, hint, href }: { label: string; value: number | string; hint: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-medium text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </>
  );
  return href ? (
    <Link href={href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-200 hover:shadow">
      {body}
    </Link>
  ) : (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">{body}</div>
  );
}

/** Second row of the dashboard: money trend, reach, top services and service quality. */
function Insights({ insights: i, sellsServices }: { insights: VendorInsights; sellsServices: boolean }) {
  const change = i.earningsLastMonth ? Math.round(((i.earningsThisMonth - i.earningsLastMonth) / i.earningsLastMonth) * 100) : null;
  const max = Math.max(1, ...i.earningsByDay.map((d) => d.total));
  const last30 = i.earningsByDay.reduce((a, d) => a + d.total, 0);
  const contacts = i.reach.calls + i.reach.whatsapp;
  const pct = (v: number | null) => (v === null ? "—" : `${v}%`);

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Earned this month"
          value={ksh(i.earningsThisMonth)}
          hint={change === null ? `${ksh(i.earningsLastMonth)} last month` : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs last month (${ksh(i.earningsLastMonth)})`}
          href="/owner/earnings"
        />
        <Kpi label="Average job value" value={ksh(i.averageJobValue)} hint="Paid bookings and orders, before commission" />
        <Kpi label="Customers" value={i.customers} hint={`${i.repeatCustomers} came back more than once`} />
        {sellsServices ? (
          <Kpi label="Completion rate" value={pct(i.completionRate)} hint={`Acceptance rate ${pct(i.acceptanceRate)}`} href="/owner/bookings" />
        ) : (
          <Kpi label="Listing views" value={i.reach.views.toLocaleString("en-KE")} hint={`${contacts} calls and WhatsApp taps`} />
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-medium text-navy-900">Earnings, last 30 days</h3>
            <span className="text-sm text-slate-600">{ksh(last30)} after commission</span>
          </div>
          <div className="mt-4 flex h-36 items-end gap-[3px]" role="img" aria-label={`Daily earnings for the last 30 days, total ${ksh(last30)}`}>
            {i.earningsByDay.map((d) => (
              <div key={d.day} className="group relative flex h-full flex-1 items-end">
                <div
                  className={`w-full rounded-t ${d.total > 0 ? "bg-navy-600 group-hover:bg-sun-500" : "bg-slate-100"}`}
                  style={{ height: d.total > 0 ? `${Math.max(4, (d.total / max) * 100)}%` : "3px" }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-navy-950 px-2 py-1 text-xs text-white group-hover:block">
                  {fmtDay(d.day)}: {ksh(d.total)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-slate-400">
            <span>{fmtDay(i.earningsByDay[0].day)}</span>
            <span>Today</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-medium text-navy-900">How customers find you</h3>
          <dl className="mt-3 space-y-2 text-sm">
            <Stat label="Listing views" value={i.reach.views} />
            <Stat label="Phone calls" value={i.reach.calls} />
            <Stat label="WhatsApp taps" value={i.reach.whatsapp} />
            <Stat label="Paying customers" value={i.customers} />
          </dl>
          <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            {i.reach.views > 0
              ? `${Math.round((i.customers / i.reach.views) * 1000) / 10}% of views turned into paying customers.`
              : "Views are counted each time someone opens your listing."}
          </p>
        </div>
      </section>

      {sellsServices && (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-medium text-navy-900">Top services</h3>
          </div>
          {i.topServices.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Your most booked services will show here.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-2 font-medium">Service</th>
                  <th className="px-5 py-2 text-right font-medium">Bookings</th>
                  <th className="px-5 py-2 text-right font-medium">Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {i.topServices.map((t) => (
                  <tr key={t.name}>
                    <td className="px-5 py-2.5 text-slate-900">{t.name}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{t.count}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{ksh(t.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-medium tabular-nums text-slate-900">{value.toLocaleString("en-KE")}</dd>
    </div>
  );
}
