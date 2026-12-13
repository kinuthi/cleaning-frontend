"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { RequireAuth } from "@/components/RequireAuth";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";

const TITLES: [string, string][] = [
  ["/admin/listings", "Service listings"],
  ["/admin/products", "Products"],
  ["/admin/orders", "Orders"],
  ["/admin/bookings", "Bookings"],
  ["/admin/kyc", "Vendor verification"],
  ["/admin/payments", "Payments & refunds"],
  ["/admin/payouts", "Payouts"],
  ["/admin/reviews", "Reviews"],
  ["/admin/reports", "Reports"],
  ["/admin/settings", "Settings"],
  ["/admin/owners", "Vendors"],
  ["/admin/customers", "Customers"],
  ["/admin/notifications", "Notifications"],
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth role="ADMIN">
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

interface Counts {
  listings: number;
  products: number;
  orders: number;
  disputes: number;
  kyc: number;
  refunds: number;
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { token } = useAuth();
  const { unreadCount } = useNotifications();
  const [counts, setCounts] = useState<Counts>({ listings: 0, products: 0, orders: 0, disputes: 0, kyc: 0, refunds: 0 });

  // Review badges; refreshed when moving between pages and when notifications change.
  useEffect(() => {
    api<{
      listings: { PENDING: number };
      products: { PENDING: number };
      orders: { PENDING: number; DISPUTED?: number; DEPOSIT_REVIEW?: number };
      bookings?: { DISPUTED?: number };
      kycPending?: number;
      refundsManual?: number;
    }>("/admin/stats", { token })
      .then((s) =>
        setCounts({
          listings: s.listings.PENDING,
          products: s.products.PENDING,
          orders: s.orders.DISPUTED ?? 0,
          disputes: s.bookings?.DISPUTED ?? 0,
          kyc: s.kycPending ?? 0,
          refunds: s.refundsManual ?? 0,
        }),
      )
      .catch(() => {});
  }, [token, pathname, unreadCount]);

  const awaiting = counts.listings + counts.products + counts.kyc;
  const title = TITLES.find(([p]) => pathname.startsWith(p))?.[1] ?? "Dashboard";

  return (
    <DashboardShell
      portalLabel="Admin portal"
      homeHref="/admin"
      title={title}
      notificationsHref="/admin/notifications"
      sections={[
        {
          title: "Manage",
          items: [
            { href: "/admin", label: "Dashboard", icon: "dashboard" },
            { href: "/admin/listings", label: "Service listings", icon: "listings", badge: counts.listings },
            { href: "/admin/products", label: "Products", icon: "box", badge: counts.products },
            { href: "/admin/bookings", label: "Bookings", icon: "calendar", badge: counts.disputes, badgeTone: "alert" },
            { href: "/admin/orders", label: "Orders", icon: "cart", badge: counts.orders, badgeTone: "alert" },
          ],
        },
        {
          title: "Money",
          items: [
            { href: "/admin/payments", label: "Payments & refunds", icon: "money", badge: counts.refunds, badgeTone: "alert" },
            { href: "/admin/payouts", label: "Payouts", icon: "wallet" },
            { href: "/admin/reports", label: "Reports", icon: "chart" },
          ],
        },
        {
          title: "People",
          items: [
            { href: "/admin/kyc", label: "Vendor verification", icon: "shield", badge: counts.kyc },
            { href: "/admin/owners", label: "Vendors", icon: "owners" },
            { href: "/admin/reviews", label: "Reviews", icon: "star" },
            { href: "/admin/customers", label: "Customers", icon: "customers" },
            { href: "/admin/notifications", label: "Notifications", icon: "bell", badge: "unread" },
            { href: "/admin/settings", label: "Settings", icon: "settings" },
          ],
        },
      ]}
      headerExtra={
        awaiting > 0 && (
          <Link
            href={counts.kyc > 0 ? "/admin/kyc" : counts.listings > 0 ? "/admin/listings?status=PENDING" : "/admin/products?status=PENDING"}
            className="hidden items-center gap-2 rounded-full bg-sun-100 px-3 py-1.5 text-xs font-medium text-orange-800 hover:bg-sun-300/50 sm:inline-flex"
          >
            <span className="size-2 rounded-full bg-sun-500" /> {awaiting} awaiting review
          </Link>
        )
      }
    >
      {children}
    </DashboardShell>
  );
}
