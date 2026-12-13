import Link from "next/link";
import { fromPrice, ksh, PRODUCT_KIND_LABEL } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { PinIcon } from "./icons";

export function ProductCard({ product: p }: { product: Product }) {
  const price = fromPrice(p);
  const soldOut = p.kind !== "RENT_MACHINE" && p.stock < 1;
  return (
    <Link
      href={`/p/${p.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-navy-200 hover:shadow-md"
    >
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-navy-50 text-5xl">
        {p.photos[0] ? (
          // Vendor-supplied URLs from any host, so a plain <img>.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photos[0]} alt="" className="size-full object-cover transition group-hover:scale-[1.02]" />
        ) : (
          <span aria-hidden>{p.kind === "DETERGENT" ? "🧴" : "🧹"}</span>
        )}
        <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium text-navy-800 shadow-sm">
          {PRODUCT_KIND_LABEL[p.kind]}
        </span>
        {p.condition === "USED" && (
          <span className="absolute top-2 right-2 rounded-full bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-white">Used</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-slate-500">{p.category}</p>
        <h3 className="mt-0.5 line-clamp-2 font-medium text-slate-900 group-hover:text-navy-700">{p.name}</h3>
        <p className="mt-2 text-lg font-semibold text-navy-900">
          {p.kind === "RENT_MACHINE" && <span className="text-xs font-normal text-slate-500">from </span>}
          {ksh(price.amount)} <span className="text-xs font-normal text-slate-500">{price.per || (p.unit ? `/ ${p.unit}` : "")}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-slate-500">
          <span className="flex min-w-0 items-center gap-1">
            <PinIcon width={13} height={13} className="shrink-0" />
            <span className="truncate">
              {p.city || "Kenya"}
              {p.distanceKm !== undefined ? ` · ${p.distanceKm} km` : ""}
            </span>
          </span>
          {soldOut ? (
            <span className="font-medium text-red-600">Sold out</span>
          ) : p.delivery.offered ? (
            <span className="text-emerald-700">Delivers</span>
          ) : (
            <span>Pickup only</span>
          )}
        </div>
      </div>
    </Link>
  );
}
