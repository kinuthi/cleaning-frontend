"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useAuth } from "@/lib/auth";
import { SITE_NAME } from "@/lib/config";
import { useNotifications } from "@/lib/notifications";
import { DashIcon, type IconName } from "./icons";

export interface DashNavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Count shown as a pill; "unread" uses the notification count. */
  badge?: number | "unread";
  /** Highlight style for counts that need action. */
  badgeTone?: "attention" | "alert";
}

export interface DashNavSection {
  title: string;
  items: DashNavItem[];
}

/**
 * Admin-style layout shared by the admin portal and the vendor dashboard:
 * dark left nav (drawer on mobile), top bar with page title and notifications.
 */
export function DashboardShell({
  portalLabel,
  homeHref,
  sections,
  title,
  notificationsHref,
  headerExtra,
  children,
}: {
  portalLabel: string;
  homeHref: string;
  sections: DashNavSection[];
  title: string;
  notificationsHref: string;
  headerExtra?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Longest matching nav href wins, so /owner/products/new highlights "Products", not "Dashboard".
  const allHrefs = sections.flatMap((s) => s.items.map((i) => i.href));
  const activeHref = allHrefs
    .filter((h) => (h === homeHref ? pathname === homeHref : pathname === h || pathname.startsWith(`${h}/`)))
    .sort((a, b) => b.length - a.length)[0];

  const initials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-950 text-navy-100">
      <Link href={homeHref} className="flex h-16 items-center gap-3 border-b border-white/10 px-5" onClick={() => setMobileOpen(false)}>
        <LogoMark size={34} />
        <span className="leading-tight">
          <span className="block text-sm font-bold text-white">{SITE_NAME}</span>
          <span className="block text-[11px] font-medium tracking-wide text-sun-400 uppercase">{portalLabel}</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {sections.map((section, si) => (
          <div key={section.title}>
            <p className={`px-3 pb-2 text-[11px] font-medium tracking-wider text-navy-200/60 uppercase ${si > 0 ? "pt-6" : ""}`}>
              {section.title}
            </p>
            {section.items.map((item) => {
              const active = item.href === activeHref;
              const count = item.badge === "unread" ? unreadCount : (item.badge ?? 0);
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
                    <DashIcon name={item.icon} />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        item.badge === "unread" || item.badgeTone === "alert" ? "bg-red-500 text-white" : "bg-sun-400 text-navy-950"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}

        <p className="px-3 pt-6 pb-2 text-[11px] font-medium tracking-wider text-navy-200/60 uppercase">Shortcuts</p>
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100/80 hover:bg-white/5 hover:text-white">
          <DashIcon name="site" /> View public site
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
            <DashIcon name="logout" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-navy-950/60" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <DashIcon name="menu" />
          </button>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{portalLabel}</p>
            <h1 className="truncate text-lg leading-tight font-medium text-navy-900">{title}</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {headerExtra}
            <NotificationBell viewAllHref={notificationsHref} />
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
