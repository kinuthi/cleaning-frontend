"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LocateIcon, SearchIcon } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PRODUCT_KIND_PLURAL } from "@/lib/catalog";
import { getCurrentPosition } from "@/lib/geo";
import type { Product, ProductKind } from "@/lib/types";

const KINDS: ["" | ProductKind, string][] = [
  ["", "Everything"],
  ["RENT_MACHINE", "Rent a machine"],
  ["SALE_MACHINE", "Buy a machine"],
  ["DETERGENT", "Detergents & supplies"],
];
const RADII = [10, 25, 50, 100, 300];

export function ShopView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { user } = useAuth();

  const kind = (params.get("kind") ?? "") as "" | ProductKind;
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const lat = params.get("lat");
  const lng = params.get("lng");
  const radius = params.get("radius") ?? "50";
  const near = params.get("near") ?? "";

  const [text, setText] = useState(q);
  const [categories, setCategories] = useState<string[]>([]);
  const [result, setResult] = useState<{ key: string; products: Product[]; error: string } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    api<{ results: string[] }>(`/products/categories${kind ? `?kind=${kind}` : ""}`)
      .then(({ results }) => setCategories(results))
      .catch(() => setCategories([]));
  }, [kind]);

  const key = params.toString();
  useEffect(() => {
    const qs = new URLSearchParams();
    if (kind) qs.set("kind", kind);
    if (category) qs.set("category", category);
    if (q) qs.set("q", q);
    if (lat && lng) {
      qs.set("lat", lat);
      qs.set("lng", lng);
      qs.set("radius", radius);
    }
    api<{ results: Product[] }>(`/products?${qs}`)
      .then(({ results }) => setResult({ key, products: results, error: "" }))
      .catch((e: Error) => setResult({ key, products: [], error: e.message }));
  }, [key, kind, category, q, lat, lng, radius]);

  const nearMe = async () => {
    setGeoError("");
    // Use the saved account location when there is one; otherwise ask the browser.
    if (user?.location?.lat !== undefined && user.location.lng !== undefined) {
      update({ lat: String(user.location.lat), lng: String(user.location.lng), near: user.location.city });
      return;
    }
    setLocating(true);
    try {
      const p = await getCurrentPosition();
      update({ lat: p.lat.toFixed(5), lng: p.lng.toFixed(5), near: "your location" });
    } catch (e) {
      setGeoError((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  const loading = !result || result.key !== key;
  const heading = kind ? PRODUCT_KIND_PLURAL[kind] : "Cleaning machines & supplies";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-medium text-navy-900">{heading}</h1>
      <p className="mt-1 text-slate-600">
        Rent or buy from verified vendors{near ? ` near ${near}` : ""}. Delivery fees are worked out from your location before you order.
      </p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {KINDS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => update({ kind: value || undefined, category: undefined })}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              kind === value ? "bg-navy-800 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-[1fr_220px_auto]">
        <form
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-3"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: text.trim() || undefined });
          }}
        >
          <SearchIcon className="shrink-0 text-slate-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by name, brand or model"
            className="w-full py-2.5 text-sm outline-none"
            aria-label="Search products"
          />
        </form>
        <select
          value={category}
          onChange={(e) => update({ category: e.target.value || undefined })}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
          aria-label="Category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          {lat && lng ? (
            <>
              <select
                value={radius}
                onChange={(e) => update({ radius: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                aria-label="Distance"
              >
                {RADII.map((r) => (
                  <option key={r} value={r}>
                    Within {r} km
                  </option>
                ))}
              </select>
              <button onClick={() => update({ lat: undefined, lng: undefined, near: undefined, radius: undefined })} className="text-sm text-slate-500 hover:text-navy-700">
                Clear
              </button>
            </>
          ) : (
            <button
              onClick={nearMe}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-lg border border-navy-200 px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50 disabled:opacity-60"
            >
              <LocateIcon /> {locating ? "Finding you…" : "Near me"}
            </button>
          )}
        </div>
      </div>
      {geoError && <p className="mt-2 text-sm text-red-600">{geoError}</p>}

      {result?.error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{result.error}</p>}
      {loading && <p className="mt-8 text-slate-500">Loading…</p>}
      {!loading && result.products.length === 0 && !result.error && (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-800">Nothing matches yet.</p>
          <p className="mt-1 text-sm text-slate-600">
            Try another category{lat ? " or a wider distance" : ""}. Sell machines or supplies?{" "}
            <Link href="/register?as=vendor" className="font-medium text-navy-700 underline">
              List them here
            </Link>
          </p>
        </div>
      )}
      {!loading && result.products.length > 0 && (
        <>
          <p className="mt-6 text-sm text-slate-500">
            {result.products.length} result{result.products.length === 1 ? "" : "s"}
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
