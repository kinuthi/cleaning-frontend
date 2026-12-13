"use client";

import Link from "next/link";
import { CATEGORY_LABEL } from "@/lib/links";
import type { Business } from "@/lib/types";
import { ContactButtons } from "./ContactButtons";
import { CheckBadgeIcon, PinIcon } from "./icons";

export function CategoryBadge({ category }: { category: Business["category"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        {
          CLEANING: "bg-sun-100 text-orange-800",
          LAUNDROMAT: "bg-navy-100 text-navy-700",
          STEWARD: "bg-emerald-50 text-emerald-700",
          REPAIR: "bg-slate-100 text-slate-700",
        }[category]
      }`}
    >
      {CATEGORY_LABEL[category]}
    </span>
  );
}

export function BusinessCard({
  business: b,
  active = false,
  onHover,
}: {
  business: Business;
  active?: boolean;
  onHover?: (id: string | null) => void;
}) {
  return (
    <article
      onMouseEnter={() => onHover?.(b.id)}
      className={`rounded-xl border bg-white p-4 shadow-sm transition ${
        active ? "border-sun-400 ring-2 ring-sun-300" : "border-slate-200 hover:border-navy-200"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={b.category} />
            {b.featured && (
              <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-medium text-sun-400">Featured</span>
            )}
          </div>
          <h3 className="mt-2 flex items-center gap-1.5 text-lg font-medium text-slate-900">
            <Link href={`/b/${b.slug}`} className="truncate hover:text-navy-700">
              {b.name}
            </Link>
            {b.verified && <CheckBadgeIcon className="shrink-0 text-navy-600" aria-label="Verified" />}
          </h3>
          {(b.rating?.count || b.fromPrice) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
              {b.rating && b.rating.count > 0 && (
                <span className="font-medium text-slate-800">
                  <span className="text-sun-500">★</span> {b.rating.overall.toFixed(1)} <span className="font-normal text-slate-500">({b.rating.count})</span>
                </span>
              )}
              {b.fromPrice ? <span className="text-slate-700">From <b className="text-navy-900">KSh {b.fromPrice.toLocaleString("en-KE")}</b></span> : null}
            </p>
          )}
          <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
            <PinIcon className="mt-0.5 shrink-0" width={15} height={15} />
            <span>
              {b.address}
              {b.distanceKm !== undefined && (
                <span className="ml-1 font-medium text-navy-700">· {b.distanceKm} km away</span>
              )}
            </span>
          </p>
        </div>
      </div>

      {b.services.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {b.services.slice(0, 4).map((s) => (
            <li key={s} className="rounded-md bg-navy-50 px-2 py-1 text-xs text-navy-800">
              {s}
            </li>
          ))}
          {b.services.length > 4 && (
            <li className="px-1 py-1 text-xs text-slate-500">+{b.services.length - 4} more</li>
          )}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {b.bookable ? (
          <Link href={`/b/${b.slug}/book`} className="rounded-lg bg-sun-400 px-3 py-2 text-sm font-semibold text-navy-950 hover:bg-sun-500">
            Book now
          </Link>
        ) : (
          <ContactButtons business={b} size="sm" />
        )}
        <Link
          href={`/b/${b.slug}`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50 hover:text-navy-900"
        >
          View details <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}
