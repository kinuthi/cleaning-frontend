"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { RequireAuth } from "@/components/RequireAuth";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SITE_NAME } from "@/lib/config";
import { useNotifications } from "@/lib/notifications";

type IconName = "dashboard" | "listings" | "owners" | "customers" | "bell" | "site" | "logout" | "menu";

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </>
    ),
    listings: (
      <>
        <path d="M3 21h18M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-6h6v6M9 10h.01M15 10h.01" />
      </>
    ),
    owners: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 9M22 21a7 7 0 0 0-4-6.3" />
      </>
    ),
    bell: (
      <>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </>
    ),
    customers: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
      </>
    ),
    site: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20" />
      </>
    ),
    logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  };
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[name]}
    </svg>
  );
}

const NAV: { href: string; label: string; icon: IconName; badge?: "pending" | "unread" }[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/listings", label: "Listings", icon: "listings", badge: "pending" },
  { href: "/admin/owners", label: "Vendors", icon: "owners" },
  { href: "/admin/customers", label: "Customers", icon: "customers" },
  { href: "/admin/notifications", label: "Notifications", icon: "bell", badge: "unread" },
];

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/listings": "Listings",
  "/admin/owners": "Vendors",
  "/admin/customers": "Customers",
  "/admin/notifications": "Notifications",
};

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth role="ADMIN">
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, token, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, setPending] = useState(0);

  // Pending-review badge; refreshed when moving between pages and when notifications change.
  useEffect(() => {
    api<{ listings: { PENDING: number } }>("/admin/stats", { token })
      .then((s) => setPending(s.listings.PENDING))
      .catch(() => {});
  }, [token, pathname, unreadCount]);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const initials = (user?.name ?? "A")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-950 text-navy-100">
      <Link href="/admin" className="flex h-16 items-center gap-3 border-b border-white/10 px-5" onClick={() => setMobileOpen(false)}>
        <LogoMark size={34} />
        <span className="leading-tight">
          <span className="block text-sm font-bold text-white">{SITE_NAME}</span>
          <span className="block text-[11px] font-medium tracking-wide text-sun-400 uppercase">Admin portal</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[11px] font-medium tracking-wider text-navy-200/60 uppercase">Manage</p>
        {NAV.map((item) => {
          const active = isActive(item.href);
          const count = item.badge === "pending" ? pending : item.badge === "unread" ? unreadCount : 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-white/10 text-white shadow-inner" : "text-navy-100/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className={active ? "text-sun-400" : ""}>
                <Icon name={item.icon} />
              </span>
              <span className="flex-1">{item.label}</span>
              {count > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    item.badge === "pending" ? "bg-sun-400 text-navy-950" : "bg-red-500 text-white"
                  }`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}

        <p className="px-3 pt-6 pb-2 text-[11px] font-medium tracking-wider text-navy-200/60 uppercase">Shortcuts</p>
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100/80 hover:bg-white/5 hover:text-white">
          <Icon name="site" /> View public site
        </Link>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="grid size-9 place-items-center rounded-full bg-sun-400 text-sm font-bold text-navy-950">{initials}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium text-white">{user?.name}</span>
            <span className="block truncate text-xs text-navy-200/70">{user?.email}</span>
          </span>
          <button onClick={logout} className="rounded-md p-2 text-navy-200 hover:bg-white/10 hover:text-white" aria-label="Log out" title="Log out">
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-navy-950/60" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Admin</p>
            <h1 className="truncate text-lg leading-tight font-medium text-navy-900">{TITLES[pathname] ?? "Admin"}</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {pending > 0 && (
              <Link
                href="/admin/listings?status=PENDING"
                className="hidden items-center gap-2 rounded-full bg-sun-100 px-3 py-1.5 text-xs font-medium text-orange-800 hover:bg-sun-300/50 sm:inline-flex"
              >
                <span className="size-2 rounded-full bg-sun-500" /> {pending} awaiting review
              </Link>
            )}
            <NotificationBell viewAllHref="/admin/notifications" />
            <span className="hidden h-8 w-px bg-slate-200 sm:block" />
            <span className="hidden items-center gap-2 sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-navy-800 text-sm font-bold text-white">{initials}</span>
              <span className="text-sm font-medium text-slate-700">{user?.name?.split(" ")[0]}</span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
