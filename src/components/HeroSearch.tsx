"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getCurrentPosition } from "@/lib/geo";
import type { Category } from "@/lib/types";
import { LocateIcon, SearchIcon } from "./icons";
import { PlaceSearchInput, useMapsEnabled, type PlaceResult } from "./maps";

export function HeroSearch() {
  const router = useRouter();
  const mapsEnabled = useMapsEnabled();
  const [category, setCategory] = useState<Category | "">("");
  const [place, setPlace] = useState<PlaceResult | null>(null);
  const [q, setQ] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const go = (loc?: { lat: number; lng: number; label?: string }) => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (q.trim()) p.set("q", q.trim());
    if (loc) {
      p.set("lat", loc.lat.toFixed(6));
      p.set("lng", loc.lng.toFixed(6));
      if (loc.label) p.set("near", loc.label);
    }
    router.push(`/search?${p.toString()}`);
  };

  const useMyLocation = async () => {
    setError("");
    setLocating(true);
    try {
      go({ ...(await getCurrentPosition()), label: "your location" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white/10 p-3 shadow-2xl ring-1 ring-white/15 backdrop-blur">
      <div className="-mx-3 mb-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
        {(
          [
            ["", "All"],
            ["CLEANING", "Cleaning companies"],
            ["LAUNDROMAT", "Laundromats"],
            ["STEWARD", "Stewards"],
            ["REPAIR", "Repairs"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setCategory(value)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === value ? "bg-sun-400 text-navy-950" : "text-white/85 ring-1 ring-white/25 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form
        className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-xl bg-white p-2 sm:grid-cols-[minmax(0,1fr)_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          go(place ? { lat: place.lat, lng: place.lng, label: place.name || place.address } : undefined);
        }}
      >
        {mapsEnabled ? (
          <PlaceSearchInput bare onSelect={setPlace} placeholder="Where are you? e.g. Kilimani, Nairobi" />
        ) : (
          <label className="flex items-center gap-2 px-3">
            <SearchIcon className="text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, service or area"
              className="h-11 w-full bg-transparent text-slate-900 outline-none placeholder:text-slate-400"
            />
          </label>
        )}
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-sun-400 px-6 font-medium text-navy-950 hover:bg-sun-500"
        >
          <SearchIcon /> Search
        </button>
      </form>

      <div className="mt-3 flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10 disabled:opacity-60"
        >
          <LocateIcon /> {locating ? "Finding you…" : "Use my current location"}
        </button>
        {error && <p className="text-sm text-sun-300">{error}</p>}
      </div>
    </div>
  );
}
