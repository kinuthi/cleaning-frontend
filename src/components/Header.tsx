"use client";

import { CartLink } from "./commerce/CartLink";
import Link from "next/link";
import { useState } from "react";
import { homeFor, useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";
import { SITE_NAME } from "@/lib/config";
import { Logo } from "./Logo";
import { NotificationBell } from "./notifications/NotificationBell";

/** Secondary links, kept in the phone menu (the footer also has them). */
const MORE = [
  { href: "/search", label: "All services" },
  { href: "/shop?kind=RENT_MACHINE", label: "Rent machines" },
  { href: "/shop", label: "Shop machines & supplies" },
];

/** The three main calls to action, in this order. Vendors add a listing from their dashboard. */
function mainActions(user: User | null) {
  return [
    {
      href: user?.role === "VENDOR" ? "/owner/new" : "/register?as=vendor",
      label: "List your business",
      tone: "bg-sun-400 text-navy-950 hover:bg-sun-500",
      hidden: user?.role === "ADMIN",
    },
    { href: "/search?category=CLEANING", label: "Find a Cleaning Company", tone: "bg-navy-800 text-white hover:bg-navy-900", hidden: false },
    {
      href: "/search?category=LAUNDROMAT",
      label: "Find a Laundromat",
      tone: "border border-navy-800 bg-white text-navy-800 hover:bg-navy-50",
      hidden: false,
    },
  ].filter((a) => !a.hidden);
}

export function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const dashboard = user ? homeFor(user.role) : "/";
  const dashboardLabel = user?.role === "CUSTOMER" ? "My account" : "Dashboard";
  const actions = mainActions(user);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" aria-label={`${SITE_NAME} home`} className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop: the three main buttons */}
        <nav aria-label="Main" className="ml-auto hidden items-center gap-2 lg:flex">
          {actions.map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition ${a.tone}`}
            >
              {a.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <NotificationBell viewAllHref={`${dashboard}/notifications`} />
              {user.role === "CUSTOMER" && (
                <CartLink className="text-sm font-medium text-navy-900 hover:text-navy-600" />
              )}
              <Link href={dashboard} className="whitespace-nowrap text-sm font-medium text-navy-900 hover:text-navy-600">
                {dashboardLabel}
              </Link>
              <button onClick={logout} className="whitespace-nowrap text-sm font-medium text-slate-600 hover:text-navy-700">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-navy-900 hover:text-navy-600">
                Login
              </Link>
              <Link href="/register" className="whitespace-nowrap text-sm font-medium text-navy-900 hover:text-navy-600">
                Sign up
              </Link>
            </>
          )}
        </div>

        {user && (
          <div className="ml-auto lg:hidden">
            <NotificationBell viewAllHref={`${dashboard}/notifications`} />
          </div>
        )}
        <button
          className={`${user ? "" : "ml-auto"} rounded-md p-2 text-slate-700 lg:hidden`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* Phones and tablets: the same three buttons in a row under the logo */}
      <nav
        aria-label="Main"
        className={`mx-auto grid max-w-7xl gap-2 px-4 pb-3 lg:hidden ${actions.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {actions.map((a) => (
          <Link
            key={a.label}
            href={a.href}
            className={`flex items-center justify-center rounded-lg px-2 py-2 text-center text-xs font-semibold leading-tight shadow-sm transition sm:text-sm ${a.tone}`}
          >
            {a.label}
          </Link>
        ))}
      </nav>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden" onClick={() => setOpen(false)}>
          <nav className="flex flex-col gap-1 text-sm">
            {MORE.map((n) => (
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
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
