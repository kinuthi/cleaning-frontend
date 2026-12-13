"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { DailyBarChart } from "@/components/admin/DailyBarChart";
import { ListingActions } from "@/components/admin/ListingActions";
import { CategoryBadge } from "@/components/BusinessCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { timeAgo } from "@/lib/notifications";
import { ksh } from "@/lib/catalog";
import type { BookingStatus, OrderStatus, OwnerBusiness } from "@/lib/types";

interface Stats {
  listings: { total: number; PENDING: number; APPROVED: number; REJECTED: number; cleaning: number; laundromat: number; steward: number; repair: number };
  owners: { total: number; last7Days: number };
  customers: { total: number; last7Days: number };
  products: { PENDING: number; APPROVED: number; REJECTED: number };
  orders: Record<OrderStatus, number>;
  bookings: Record<BookingStatus, number>;
  kycPending: number;
  refundsManual: number;
  money: { collected: number; payments: number; commission: number; escrow: number; refunded: number; paidOut: number };
  engagement: { views: number; calls: number; whatsapp: number; directions: number };
  listingsPerDay: { date: string; count: number }[];
  pending: OwnerBusiness[];
  topListings: (OwnerBusiness & { contacts: number })[];
}

const nf = new Intl.NumberFormat();

export default function AdminDashboardPage() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api<Stats>("/admin/stats", { token })
        .then(setStats)
        .catch((e: Error) => setError(e.message)),
    [token],
  );
  useEffect(() => {
    load();
  }, [load]);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>;
  if (!stats) return <DashboardSkeleton />;

  const contacts = stats.engagement.calls + stats.engagement.whatsapp + stats.engagement.directions;
  const contactRate = stats.engagement.views ? Math.round((contacts / stats.engagement.views) * 100) : 0;
  const newThisFortnight = stats.listingsPerDay.reduce((a, d) => a + d.count, 0);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="hero-gradient relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm text-navy-100">Welcome back,</p>
        <h2 className="text-2xl font-bold sm:text-3xl">{user?.name}</h2>
        <p className="mt-2 max-w-xl text-navy-100">
          {stats.listings.PENDING > 0
            ? `${stats.listings.PENDING} listing${stats.listings.PENDING === 1 ? " is" : "s are"} waiting for your review.`
            : stats.products.PENDING > 0
              ? "No service listings are waiting for review."
              : "No listings are waiting for review. You're all caught up."}
          {stats.products.PENDING > 0 &&
            ` ${stats.products.PENDING} product${stats.products.PENDING === 1 ? " is" : "s are"} waiting too.`}
        </p>
        {stats.listings.PENDING > 0 && (
          <Link
            href="/admin/listings?status=PENDING"
            className="mt-4 inline-block rounded-lg bg-sun-400 px-4 py-2 text-sm font-medium text-navy-950 hover:bg-sun-500"
          >
            Review now
          </Link>
        )}
      </section>

      {/* Money */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Money collected" value={ksh(stats.money.collected)} hint={`${stats.money.payments} payments`} accent="bg-emerald-500" href="/admin/payments" />
        <Kpi label="Commission earned" value={ksh(stats.money.commission)} hint="After refunds" accent="bg-sun-400" href="/admin/reports" />
        <Kpi label="Held in escrow" value={ksh(stats.money.escrow)} hint="Paid, waiting for the job to finish" accent="bg-navy-600" />
        <Kpi
          label="Needs attention"
          value={stats.kycPending + (stats.bookings.DISPUTED ?? 0) + (stats.orders.DISPUTED ?? 0) + stats.refundsManual}
          hint={`${stats.kycPending} verifications · ${(stats.bookings.DISPUTED ?? 0) + (stats.orders.DISPUTED ?? 0)} disputes · ${stats.refundsManual} refunds to send`}
          accent="bg-red-500"
          href={stats.kycPending ? "/admin/kyc" : (stats.bookings.DISPUTED ?? 0) ? "/admin/bookings?status=DISPUTED" : (stats.orders.DISPUTED ?? 0) ? "/admin/orders?status=DISPUTED" : "/admin/payments"}
        />
      </section>

      {/* KPI tiles */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi
          label="Upcoming bookings"
          value={(stats.bookings.PAID ?? 0) + (stats.bookings.ACCEPTED ?? 0) + (stats.bookings.IN_PROGRESS ?? 0)}
          hint={`${(stats.bookings.CONFIRMED ?? 0) + (stats.bookings.REVIEWED ?? 0)} completed`}
          accent="bg-navy-600"
          href="/admin/bookings"
        />
        <Kpi label="Live products" value={stats.products.APPROVED} hint={`${stats.products.PENDING} awaiting review`} accent="bg-sun-400" href="/admin/products?status=PENDING" />
        <Kpi
          label="Open orders"
          value={(stats.orders.PENDING ?? 0) + (stats.orders.ACCEPTED ?? 0) + (stats.orders.DISPATCHED ?? 0) + (stats.orders.DELIVERED ?? 0)}
          hint={`${stats.orders.COMPLETED} completed`}
          accent="bg-navy-600"
          href="/admin/orders"
        />
        <Kpi label="Live listings" value={stats.listings.APPROVED} hint={`${stats.listings.cleaning} cleaning · ${stats.listings.laundromat} laundromats`} accent="bg-emerald-500" />
        <Kpi label="Pending review" value={stats.listings.PENDING} hint={`${stats.listings.REJECTED} rejected`} accent="bg-sun-400" href="/admin/listings?status=PENDING" />
        <Kpi label="Vendors" value={stats.owners.total} hint={`+${stats.owners.last7Days} in the last 7 days`} accent="bg-navy-600" href="/admin/owners" />
        <Kpi label="Customers" value={stats.customers.total} hint={`+${stats.customers.last7Days} in the last 7 days`} accent="bg-sun-500" href="/admin/customers" />
        <Kpi label="Customer contacts" value={contacts} hint={`${contactRate}% of ${nf.format(stats.engagement.views)} page views`} accent="bg-whatsapp" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="New listings, last 14 days" subtitle={`${newThisFortnight} submitted`}>
          <DailyBarChart data={stats.listingsPerDay} label="new listings" />
        </Card>

        <Card title="How customers reach businesses" subtitle="All-time clicks on listing pages">
          <dl className="grid grid-cols-2 gap-3">
            <Metric label="Page views" value={stats.engagement.views} />
            <Metric label="WhatsApp chats" value={stats.engagement.whatsapp} />
            <Metric label="Phone calls" value={stats.engagement.calls} />
            <Metric label="Directions" value={stats.engagement.directions} />
          </dl>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card
          title="Waiting for review"
          subtitle="Oldest first"
          action={
            <Link href="/admin/listings?status=PENDING" className="text-sm font-medium text-navy-700 hover:underline">
              View all
            </Link>
          }
        >
          {stats.pending.length === 0 ? (
            <Empty>Nothing to review 🎉</Empty>
          ) : (
            <ul className="-mx-5 divide-y divide-slate-100">
              {stats.pending.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{b.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {b.owner?.name} · {timeAgo(b.createdAt)}
                    </p>
                  </div>
                  <CategoryBadge category={b.category} />
                  <ListingActions business={b} compact onChange={() => load()} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Top listings" subtitle="By customer contacts">
          {stats.topListings.length === 0 ? (
            <Empty>No live listings yet.</Empty>
          ) : (
            <ol className="-mx-5 divide-y divide-slate-100">
              {stats.topListings.map((b, i) => (
                <li key={b.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-50 text-xs font-bold text-navy-800">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/b/${b.slug}`} target="_blank" className="block truncate font-medium text-slate-900 hover:text-navy-700">
                      {b.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {b.stats.views} views · {b.stats.whatsapp} WhatsApp · {b.stats.calls} calls
                    </p>
                  </div>
                  <span className="text-right">
                    <span className="block text-lg font-medium text-slate-900">{b.contacts}</span>
                    <span className="block text-[11px] text-slate-500">contacts</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </section>
    </div>
  );
}

function Kpi({ label, value, hint, accent, href }: { label: string; value: number | string; hint: string; accent: string; href?: string }) {
  const body = (
    <>
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} />
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{typeof value === "number" ? nf.format(value) : value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </>
  );
  const cls = "relative block overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm";
  return href ? (
    <Link href={href} className={`${cls} transition hover:border-navy-200 hover:shadow-md`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-slate-900">{nf.format(value)}</dd>
    </div>
  );
}

function Card({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center text-sm text-slate-500">{children}</p>;
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-40 rounded-2xl bg-navy-100" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-white" />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-white" />
    </div>
  );
}
