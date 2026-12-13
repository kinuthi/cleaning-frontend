"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Stars } from "@/components/commerce/Reviews";
import { trackEvent } from "@/lib/api";
import { hoursSummary, ksh } from "@/lib/catalog";
import type { Business } from "@/lib/types";

/** Sidebar on a bookable listing: price, rating and the way into the booking steps. */
export function BookCard({ business: b }: { business: Business }) {
  useEffect(() => trackEvent(b.id, "view"), [b.id]);
  const services = b.offerings.filter((o) => o.active);
  const hours = b.availability?.weekly?.length ? hoursSummary(b.availability.weekly) : b.hours;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-medium text-navy-900">Book {b.name}</h2>
        {b.fromPrice !== undefined && (
          <p className="mt-1 text-sm text-slate-600">
            From <span className="text-xl font-semibold text-navy-900">{ksh(b.fromPrice)}</span>
          </p>
        )}
        {b.rating && b.rating.count > 0 && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <Stars value={b.rating.overall} /> {b.rating.overall.toFixed(1)} ({b.rating.count})
          </p>
        )}
      </div>

      <ul className="space-y-1.5 text-sm text-slate-700">
        <li>✓ {services.length} service{services.length === 1 ? "" : "s"} with fixed prices</li>
        {hours && <li>✓ Available {hours}</li>}
        <li>✓ Pay by M-Pesa or card</li>
      </ul>

      <Link
        href={`/b/${b.slug}/book`}
        className="block w-full rounded-lg bg-sun-400 py-3 text-center font-semibold text-navy-950 shadow-sm hover:bg-sun-500"
      >
        Book now
      </Link>
      <a href="#services" className="block text-center text-sm font-medium text-navy-700 hover:underline">
        See all prices
      </a>
      <p className="text-xs text-slate-500">
        🔒 Your money is held safely and released to the vendor only after you confirm the job is done. Free cancellation up to 24 h before.
      </p>
    </div>
  );
}
