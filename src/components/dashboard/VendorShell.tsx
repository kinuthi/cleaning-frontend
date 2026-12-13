"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { VENDOR_TYPE_LABEL } from "@/lib/catalog";
import { useNotifications } from "@/lib/notifications";
import type { VendorSummary } from "@/lib/types";
import { DashboardShell, type DashNavItem } from "./DashboardShell";

const TITLES: [string, string][] = [
  ["/owner/listings", "Service listings"],
  ["/owner/new", "Add a service listing"],
  ["/owner/products/new", "Add a product"],
  ["/owner/products", "Products"],
  ["/owner/orders", "Orders"],
  ["/owner/bookings", "Bookings"],
  ["/owner/earnings", "Earnings & payouts"],
  ["/owner/reviews", "Reviews"],
  ["/owner/verification", "Verification"],
  ["/owner/notifications", "Notifications"],
  ["/owner/", "Edit service listing"],
];

const SummaryContext = createContext<{ summary: VendorSummary | null; refresh: () => void }>({
  summary: null,
  refresh: () => {},
});

/** Dashboard counts for vendor pages; refresh after changes that affect them. */
export const useVendorSummary = () => useContext(SummaryContext);

export function VendorShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth role={["VENDOR", "ADMIN"]}>
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { token, user } = useAuth();
  const { unreadCount } = useNotifications();
  const [summary, setSummary] = useState<VendorSummary | null>(null);

  const refresh = useCallback(() => {
    api<VendorSummary>("/me/summary", { token })
      .then(setSummary)
      .catch(() => {});
  }, [token]);

  useEffect(refresh, [refresh, pathname, unreadCount]);

  // Accounts from before vendor types (or admins) see everything.
  const offers = summary?.vendorType ? summary.offers : { services: ["CLEANING"], products: ["RENT_MACHINE"] };
  const sells: DashNavItem[] = [];
  if (offers.services.length) {
    sells.push(
      { href: "/owner/listings", label: "Service listings", icon: "listings", badge: summary?.listings.REJECTED, badgeTone: "alert" },
      { href: "/owner/bookings", label: "Bookings", icon: "calendar", badge: summary?.bookings?.PAID },
    );
  }
  if (offers.products.length) {
    sells.push(
      { href: "/owner/products", label: "Products", icon: "box", badge: summary?.products.REJECTED, badgeTone: "alert" },
      { href: "/owner/orders", label: "Orders", icon: "cart", badge: summary?.orders.PENDING },
    );
  }

  const title = pathname === "/owner" ? "Dashboard" : (TITLES.find(([p]) => pathname.startsWith(p))?.[1] ?? "Dashboard");
  const portalLabel = user?.vendorType ? `${VENDOR_TYPE_LABEL[user.vendorType]} portal` : "Vendor portal";

  return (
    <SummaryContext.Provider value={{ summary, refresh }}>
      <DashboardShell
        portalLabel={portalLabel}
        homeHref="/owner"
        title={title}
        notificationsHref="/owner/notifications"
        sections={[
          { title: "Overview", items: [{ href: "/owner", label: "Dashboard", icon: "dashboard" }] },
          { title: "Sell", items: sells },
          {
            title: "Money",
            items: [
              { href: "/owner/earnings", label: "Earnings & payouts", icon: "wallet" },
              { href: "/owner/reviews", label: "Reviews", icon: "star" },
            ],
          },
          {
            title: "Account",
            items: [
              {
                href: "/owner/verification",
                label: "Verification",
                icon: "shield",
                badge: summary?.kyc && !["APPROVED", "SUBMITTED"].includes(summary.kyc.status) ? 1 : undefined,
                badgeTone: "alert",
              },
              { href: "/owner/notifications", label: "Notifications", icon: "bell", badge: "unread" },
            ],
          },
        ]}
      >
        {children}
      </DashboardShell>
    </SummaryContext.Provider>
  );
}
