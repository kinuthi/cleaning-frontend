"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BusinessCard } from "@/components/BusinessCard";
import { LocateIcon, SearchIcon } from "@/components/icons";
import { BusinessesMap, PlaceSearchInput, useMapsEnabled } from "@/components/maps";
import { api } from "@/lib/api";
import { getCurrentPosition } from "@/lib/geo";
import { CATEGORY_PLURAL } from "@/lib/catalog";
import type { Business, Category } from "@/lib/types";

const CATEGORIES = [
  ["", "All"],
  ["CLEANING", "Cleaning"],
  ["LAUNDROMAT", "Laundromats"],
  ["STEWARD", "Stewards"],
  ["REPAIR", "Repairs"],
] as const;
const RADII = [5, 10, 25, 50, 100];

type Result = { key: string; businesses: Business[]; error: string };

export function SearchView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const mapsEnabled = useMapsEnabled();

  const lat = params.get("lat");
  const lng = params.get("lng");
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const radius = params.get("radius") ?? "25";
  const near = params.get("near");
  const maxPrice = params.get("maxPrice") ?? "";
  const minRating = params.get("minRating") ?? "";
  const bookable = params.get("bookable") ?? "";
  const sort = params.get("sort") ?? "";
  const userLocation = lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;

  const queryKey = params.toString();
  const [result, setResult] = useState<Result | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const [qInput, setQInput] = useState(q);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");

  useEffect(() => {
    const p = new URLSearchParams();
    if (lat && lng) {
      p.set("lat", lat);
      p.set("lng", lng);
      p.set("radius", radius);
    }
    if (category) p.set("category", category);
    if (q) p.set("q", q);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (minRating) p.set("minRating", minRating);
    if (bookable) p.set("bookable", bookable);
    if (sort) p.set("sort", sort);
    let cancelled = false;
    api<{ results: Business[] }>(`/businesses?${p.toString()}`)
      .then(({ results }) => !cancelled && setResult({ key: queryKey, businesses: results, error: "" }))
      .catch(
        (e: Error) =>
          !cancelled && setResult({ key: queryKey, businesses: [], error: e.message || "Could not load results" }),
      );
    return () => {
      cancelled = true;
    };
  }, [queryKey, lat, lng, radius, category, q, maxPrice, minRating, bookable, sort]);

  const loading = result?.key !== queryKey;
  const businesses = result?.businesses ?? []; // keep previous results visible while loading

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const locate = async () => {
    setLocError("");
    setLocating(true);
    try {
      const pos = await getCurrentPosition();
      update({ lat: pos.lat.toFixed(6), lng: pos.lng.toFixed(6), near: "your location" });
    } catch (e) {
      setLocError((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  const heading = `${category in CATEGORY_PLURAL ? CATEGORY_PLURAL[category as Category] : "Cleaning services"}${
    near ? ` near ${near}` : ""
  }`;

  return (
    <div className="flex flex-1 flex-col">
      {/* Filters */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            {mapsEnabled && (
              <PlaceSearchInput
                className="sm:max-w-sm sm:flex-1"
                placeholder="Change area"
                onSelect={(p) => update({ lat: p.lat.toFixed(6), lng: p.lng.toFixed(6), near: p.name || p.address })}
              />
            )}
            <form
              className="flex flex-1 items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-navy-500"
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: qInput.trim() || null });
              }}
            >
              <SearchIcon className="text-slate-400" />
              <input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="Name or service, e.g. dry cleaning"
                className="h-10 w-full bg-transparent text-sm outline-none"
              />
            </form>
            <button
              onClick={locate}
              disabled={locating}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-navy-200 px-3 text-sm font-medium text-navy-800 hover:bg-navy-50 disabled:opacity-60"
            >
              <LocateIcon /> {locating ? "Locating…" : "Near me"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map(([value, label]) => (
              <button
                key={value}
                onClick={() => update({ category: value || null })}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                  category === value ? "bg-navy-800 text-white" : "bg-navy-50 text-navy-800 hover:bg-navy-100"
                }`}
              >
                {label}
              </button>
            ))}
            <label className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-2 text-sm text-slate-700">
              <input type="checkbox" checked={bookable === "true"} onChange={(e) => update({ bookable: e.target.checked ? "true" : null })} />
              Book online
            </label>
            <select value={maxPrice} onChange={(e) => update({ maxPrice: e.target.value || null })} className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm" aria-label="Price">
              <option value="">Any price</option>
              {[500, 1000, 2500, 5000, 10000].map((p) => (
                <option key={p} value={p}>
                  Services under KSh {p.toLocaleString("en-KE")}
                </option>
              ))}
            </select>
            <select value={minRating} onChange={(e) => update({ minRating: e.target.value || null })} className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm" aria-label="Rating">
              <option value="">Any rating</option>
              <option value="4.5">4.5★ and up</option>
              <option value="4">4★ and up</option>
              <option value="3">3★ and up</option>
            </select>
            <select value={sort} onChange={(e) => update({ sort: e.target.value || null })} className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm" aria-label="Sort">
              <option value="">{userLocation ? "Nearest first" : "Recommended"}</option>
              <option value="rating">Top rated</option>
              <option value="price">Lowest price</option>
            </select>
            {userLocation && (
              <select
                value={radius}
                onChange={(e) => update({ radius: e.target.value })}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                aria-label="Distance"
              >
                {RADII.map((r) => (
                  <option key={r} value={r}>
                    Within {r} km
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        {locError && <p className="mx-auto max-w-7xl px-4 pb-3 text-sm text-red-600">{locError}</p>}
      </div>

      {/* Mobile list/map toggle */}
      <div className="flex justify-center gap-1 bg-white py-2 lg:hidden">
        {(["list", "map"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${
              view === v ? "bg-sun-400 text-navy-950" : "text-slate-600"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className={view === "map" ? "hidden lg:block" : ""}>
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h1 className="text-xl font-medium text-navy-900">{heading}</h1>
            <p className="shrink-0 text-sm text-slate-500">{loading ? "Searching…" : `${businesses.length} found`}</p>
          </div>

          {!loading && result?.error && (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {result.error}. Is the API running on port 4000?
            </p>
          )}
          {!loading && !result?.error && businesses.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              <p className="font-medium text-slate-800">No businesses found here yet.</p>
              <p className="mt-1 text-sm">Try a bigger distance, another area, or clear the search text.</p>
            </div>
          )}
          <div className={`grid gap-3 transition-opacity ${loading ? "opacity-50" : ""}`}>
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} active={b.id === activeId} onHover={setActiveId} />
            ))}
          </div>
        </section>

        <section className={view === "list" ? "hidden lg:block" : ""}>
          <div className="lg:sticky lg:top-20">
            <BusinessesMap
              businesses={businesses}
              userLocation={userLocation}
              activeId={activeId}
              onActiveChange={setActiveId}
              className="h-[70vh] lg:h-[calc(100vh-7rem)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
