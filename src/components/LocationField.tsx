"use client";

import { useState } from "react";
import { getCurrentPosition } from "@/lib/geo";
import type { UserLocation } from "@/lib/types";
import { LocateIcon } from "./icons";
import { PlaceSearchInput, useMapsEnabled } from "./maps";
import { Input } from "./ui";

/**
 * Estate/town text (always required) plus an optional exact point, from Google Places
 * when Maps is configured, or from the browser's location with permission.
 */
export function LocationField({
  value,
  onChange,
  error,
}: {
  value: UserLocation;
  onChange: (next: UserLocation) => void;
  error?: string;
}) {
  const mapsEnabled = useMapsEnabled();
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const hasPoint = value.lat !== undefined && value.lng !== undefined;

  const useMyLocation = async () => {
    setGeoError("");
    setLocating(true);
    try {
      const { lat, lng } = await getCurrentPosition();
      onChange({ ...value, lat, lng });
    } catch (e) {
      setGeoError((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="space-y-2">
      {mapsEnabled && (
        <PlaceSearchInput
          placeholder="Search your estate or street"
          onSelect={(p) => onChange({ address: p.address, city: p.city || p.name, lat: p.lat, lng: p.lng })}
        />
      )}
      <Input
        name="city"
        autoComplete="address-level2"
        placeholder="Estate, town or city, e.g. Kilimani, Nairobi"
        required
        minLength={2}
        value={value.city}
        onChange={(e) => onChange({ ...value, city: e.target.value })}
        aria-invalid={!!error}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 font-medium text-navy-700 hover:underline disabled:opacity-60"
        >
          <LocateIcon className="size-4" />
          {locating ? "Finding you…" : hasPoint ? "Update to my current location" : "Use my current location"}
        </button>
        {hasPoint && <span className="text-emerald-700">✓ Exact location saved</span>}
      </div>
      {(geoError || error) && <p className="text-sm text-red-600">{error || geoError}</p>}
    </div>
  );
}
