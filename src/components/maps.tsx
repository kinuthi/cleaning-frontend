"use client";

import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  Pin,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { COUNTRY, DEFAULT_CENTER, MAPS_API_KEY, MAPS_MAP_ID } from "@/lib/config";
import type { Business } from "@/lib/types";

type LatLng = { lat: number; lng: number };

const MapsEnabled = createContext(false);

/** Loads the Google Maps JS API once for the whole app (only if a key is configured). */
export function MapsProvider({ children }: { children: ReactNode }) {
  if (!MAPS_API_KEY) return <MapsEnabled.Provider value={false}>{children}</MapsEnabled.Provider>;
  return (
    <APIProvider apiKey={MAPS_API_KEY} region={COUNTRY.toUpperCase()}>
      <MapsEnabled.Provider value={true}>{children}</MapsEnabled.Provider>
    </APIProvider>
  );
}

export const useMapsEnabled = () => useContext(MapsEnabled);

export function MapUnavailable({ className = "" }: { className?: string }) {
  return (
    <div className={`grid place-items-center rounded-xl bg-navy-100 p-6 text-center text-sm text-navy-800 ${className}`}>
      <p>
        Map unavailable. Add <code className="font-mono">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to{" "}
        <code className="font-mono">web/.env.local</code>.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Places */

export interface PlaceResult extends LatLng {
  name: string;
  address: string;
  city?: string;
}

/** Google Places (New) autocomplete box. Renders nothing when Maps is not configured. */
export function PlaceSearchInput({
  onSelect,
  placeholder = "Search an area, estate or street",
  className = "",
  bare = false,
}: {
  onSelect: (place: PlaceResult) => void;
  placeholder?: string;
  className?: string;
  /** Skip the outline, for when the box already sits inside a framed search bar. */
  bare?: boolean;
}) {
  const enabled = useMapsEnabled();
  if (!enabled) return null;
  return <PlaceSearchInner onSelect={onSelect} placeholder={placeholder} className={`${bare ? "" : "place-search "}${className}`} />;
}

function PlaceSearchInner({
  onSelect,
  placeholder,
  className,
}: {
  onSelect: (place: PlaceResult) => void;
  placeholder: string;
  className: string;
}) {
  const places = useMapsLibrary("places");
  const container = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!places || !container.current) return;
    const el = new places.PlaceAutocompleteElement({ includedRegionCodes: [COUNTRY] });
    el.setAttribute("placeholder", placeholder);
    container.current.replaceChildren(el);

    const handleSelect = async (event: Event) => {
      const { placePrediction } = event as unknown as { placePrediction: google.maps.places.PlacePrediction };
      const place = placePrediction.toPlace();
      await place.fetchFields({ fields: ["displayName", "formattedAddress", "location", "addressComponents"] });
      if (!place.location) return;
      const comp = (type: string) => place.addressComponents?.find((c) => c.types.includes(type))?.longText ?? undefined;
      onSelectRef.current({
        lat: place.location.lat(),
        lng: place.location.lng(),
        name: place.displayName ?? "",
        address: place.formattedAddress ?? place.displayName ?? "",
        city: comp("locality") ?? comp("postal_town") ?? comp("administrative_area_level_1"),
      });
    };

    el.addEventListener("gmp-select", handleSelect);
    return () => {
      el.removeEventListener("gmp-select", handleSelect);
      el.remove();
    };
  }, [places, placeholder]);

  return <div ref={container} className={className} />;
}

/* ------------------------------------------------------------ Results map */

const pinColors = (b: Business, active: boolean) =>
  active
    ? { background: "#fd7609", borderColor: "#021f6e", glyphColor: "#021f6e" }
    : b.category === "LAUNDROMAT"
      ? { background: "#3563d4", borderColor: "#021f6e", glyphColor: "#ffffff" }
      : b.category === "STEWARD"
        ? { background: "#059669", borderColor: "#021f6e", glyphColor: "#ffffff" }
        : b.category === "REPAIR"
          ? { background: "#475569", borderColor: "#021f6e", glyphColor: "#fd7609" }
          : { background: "#021f6e", borderColor: "#011550", glyphColor: "#fd7609" };

/** Map of search results. Fits all markers (and the user's position) into view. */
export function BusinessesMap({
  businesses,
  userLocation,
  activeId,
  onActiveChange,
  className = "",
}: {
  businesses: Business[];
  userLocation?: LatLng | null;
  activeId?: string | null;
  onActiveChange?: (id: string | null) => void;
  className?: string;
}) {
  const enabled = useMapsEnabled();
  if (!enabled) return <MapUnavailable className={className} />;
  const active = businesses.find((b) => b.id === activeId);

  return (
    <div className={`overflow-hidden rounded-xl ${className}`}>
      <Map
        mapId={MAPS_MAP_ID}
        defaultCenter={userLocation ?? DEFAULT_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        clickableIcons={false}
        disableDefaultUI
        zoomControl
        style={{ width: "100%", height: "100%" }}
      >
        <FitBounds businesses={businesses} userLocation={userLocation} />
        {userLocation && (
          <AdvancedMarker position={userLocation} title="You are here" zIndex={1}>
            <span className="block size-4 rounded-full border-2 border-white bg-sky-500 shadow ring-4 ring-sky-500/30" />
          </AdvancedMarker>
        )}
        {businesses.map((b) => (
          <AdvancedMarker
            key={b.id}
            position={{ lat: b.lat, lng: b.lng }}
            title={b.name}
            zIndex={b.id === activeId ? 10 : 2}
            onClick={() => onActiveChange?.(b.id)}
          >
            <Pin {...pinColors(b, b.id === activeId)} scale={b.id === activeId ? 1.25 : 1} />
          </AdvancedMarker>
        ))}
        {active && (
          <InfoWindow
            position={{ lat: active.lat, lng: active.lng }}
            pixelOffset={[0, -40]}
            onCloseClick={() => onActiveChange?.(null)}
            headerContent={<strong className="text-sm text-navy-900">{active.name}</strong>}
          >
            <div className="max-w-56 text-xs text-slate-600">
              <p>{active.address}</p>
              <Link href={`/b/${active.slug}`} className="mt-1 inline-block font-medium text-navy-700 underline">
                View details
              </Link>
            </div>
          </InfoWindow>
        )}
      </Map>
    </div>
  );
}

function FitBounds({ businesses, userLocation }: { businesses: Business[]; userLocation?: LatLng | null }) {
  const map = useMap();
  const key = businesses.map((b) => b.id).join(",") + JSON.stringify(userLocation ?? null);

  useEffect(() => {
    if (!map) return;
    const points: LatLng[] = businesses.map((b) => ({ lat: b.lat, lng: b.lng }));
    if (userLocation) points.push(userLocation);
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setCenter(points[0]);
      map.setZoom(14);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    points.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, 48);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures businesses + userLocation
  }, [map, key]);

  return null;
}

/* ----------------------------------------------------- Single location map */

export function SingleLocationMap({ point, title, className = "" }: { point: LatLng; title: string; className?: string }) {
  const enabled = useMapsEnabled();
  if (!enabled) return <MapUnavailable className={className} />;
  return (
    <div className={`overflow-hidden rounded-xl ${className}`}>
      <Map
        mapId={MAPS_MAP_ID}
        defaultCenter={point}
        defaultZoom={15}
        gestureHandling="cooperative"
        disableDefaultUI
        zoomControl
        style={{ width: "100%", height: "100%" }}
      >
        <AdvancedMarker position={point} title={title}>
          <Pin background="#021f6e" borderColor="#011550" glyphColor="#fd7609" />
        </AdvancedMarker>
      </Map>
    </div>
  );
}

/* ---------------------------------------------------- Owner location picker */

/** Click the map or drag the pin to set a business location. */
export function LocationPicker({
  value,
  onChange,
  className = "",
}: {
  value: LatLng | null;
  onChange: (p: LatLng) => void;
  className?: string;
}) {
  const enabled = useMapsEnabled();
  if (!enabled) return <MapUnavailable className={className} />;
  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200 ${className}`}>
      <Map
        mapId={MAPS_MAP_ID}
        defaultCenter={value ?? DEFAULT_CENTER}
        defaultZoom={value ? 16 : 12}
        gestureHandling="greedy"
        disableDefaultUI
        zoomControl
        clickableIcons={false}
        onClick={(e) => e.detail.latLng && onChange(e.detail.latLng)}
        style={{ width: "100%", height: "100%" }}
      >
        <PanTo point={value} />
        {value && (
          <AdvancedMarker
            position={value}
            draggable
            onDragEnd={(e) => e.latLng && onChange({ lat: e.latLng.lat(), lng: e.latLng.lng() })}
          >
            <Pin background="#fd7609" borderColor="#021f6e" glyphColor="#021f6e" scale={1.2} />
          </AdvancedMarker>
        )}
      </Map>
    </div>
  );
}

function PanTo({ point }: { point: LatLng | null }) {
  const map = useMap();
  const lat = point?.lat;
  const lng = point?.lng;
  useEffect(() => {
    if (map && lat !== undefined && lng !== undefined) map.panTo({ lat, lng });
  }, [map, lat, lng]);
  return null;
}
