"use client";

import { CartLink } from "./commerce/CartLink";
import Link from "next/link";
import { useState } from "react";
import { homeFor, useAuth } from "@/lib/auth";
import { SITE_NAME } from "@/lib/config";
import { Logo } from "./Logo";
import { NotificationBell } from "./notifications/NotificationBell";

const NAV = [
  { href: "/search", label: "Find services" },
  { href: "/shop?kind=RENT_MACHINE", label: "Rent machines" },
  { href: "/shop", label: "Shop" },
];

export function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const dashboard = user ? homeFor(user.role) : "/";
  const dashboardLabel = user?.role === "CUSTOMER" ? "My account" : "Dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link href="/" aria-label={`${SITE_NAME} home`}>
          <Logo />
        </Link>

        <nav className="ml-auto hidden items-center gap-7 text-sm text-slate-700 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-navy-700">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:ml-4 md:flex">
          {user ? (
            <>
              <NotificationBell viewAllHref={`${dashboard}/notifications`} />
              {user.role === "CUSTOMER" && (
                <>
                  <Link href="/account/bookings" className="text-sm font-medium text-navy-900 hover:text-navy-600">
                    Bookings
                  </Link>
                  <Link href="/account/orders" className="text-sm font-medium text-navy-900 hover:text-navy-600">
                    Orders
                  </Link>
                  <CartLink className="text-sm font-medium text-navy-900 hover:text-navy-600" />
                </>
              )}
              <Link href={dashboard} className="text-sm font-medium text-navy-900 hover:text-navy-600">
                {dashboardLabel}
              </Link>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-medium text-navy-900 hover:text-navy-600">
                Login
              </Link>
              <Link href="/register" className="px-2 text-sm font-medium text-navy-900 hover:text-navy-600">
                Sign up
              </Link>
              <Link
                href="/register?as=vendor"
                className="rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-navy-800"
              >
                List your business
              </Link>
            </>
          )}
        </div>

        {user && (
          <div className="ml-auto md:hidden">
            <NotificationBell viewAllHref={`${dashboard}/notifications`} />
          </div>
        )}
        <button
          className={`${user ? "" : "ml-auto"} rounded-md p-2 text-slate-700 md:hidden`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          <nav className="flex flex-col gap-1 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-2 py-2 hover:bg-navy-50">
                {n.label}
              </Link>
            ))}
            {user ? (
              <>
                {user.role === "CUSTOMER" && (
                  <>
                    <Link href="/account/bookings" className="rounded-md px-2 py-2 hover:bg-navy-50">
                      My bookings
                    </Link>
                    <Link href="/account/orders" className="rounded-md px-2 py-2 hover:bg-navy-50">
                      My orders
                    </Link>
                    <CartLink className="rounded-md px-2 py-2 hover:bg-navy-50" />
                  </>
                )}
                <Link href={dashboard} className="rounded-md px-2 py-2 hover:bg-navy-50">
                  {dashboardLabel}
                </Link>
                <button onClick={logout} className="rounded-md px-2 py-2 text-left hover:bg-navy-50">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-md px-2 py-2 hover:bg-navy-50">
                  Login
                </Link>
                <Link href="/register" className="rounded-md px-2 py-2 hover:bg-navy-50">
                  Sign up
                </Link>
                <Link href="/register?as=vendor" className="mt-1 rounded-lg bg-navy-700 px-3 py-2 text-center font-medium text-white">
                  List your business
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
