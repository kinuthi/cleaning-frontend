"use client";

import { PRICE_UNIT_LABEL, WEEKDAYS } from "@/lib/catalog";
import type { Availability, BusinessInput, PriceUnit, StewardProfile } from "@/lib/types";
import { inputClass } from "./ui";

export type OfferingDraft = BusinessInput["offerings"][number];

export const blankOffering = (unit: PriceUnit = "JOB"): OfferingDraft => ({
  name: "",
  description: "",
  price: 0,
  unit,
  minQuantity: 1,
  durationMinutes: 60,
  active: true,
});

const small = "rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-navy-500";

/** Priced services a customer can book (name, price, unit, minimum, duration). */
export function OfferingsEditor({ value, onChange, error }: { value: OfferingDraft[]; onChange: (v: OfferingDraft[]) => void; error?: string }) {
  const update = (i: number, patch: Partial<OfferingDraft>) => onChange(value.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  return (
    <div className="space-y-3">
      {value.length === 0 && (
        <p className="rounded-lg bg-sun-50 px-3 py-2 text-sm text-orange-900">
          Add at least one priced service so customers can book and pay you through the app.
        </p>
      )}
      {value.map((o, i) => (
        <div key={o.id ?? i} className={`space-y-2 rounded-lg border p-3 ${o.active ? "border-slate-200" : "border-dashed border-slate-300 opacity-70"}`}>
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
            <input className={small} placeholder="Service name, e.g. Deep cleaning" value={o.name} onChange={(e) => update(i, { name: e.target.value })} required />
            <label className="flex items-center gap-1 text-sm text-slate-600">
              KSh
              <input type="number" min={1} className={`${small} w-full`} value={o.price || ""} onChange={(e) => update(i, { price: Number(e.target.value) })} required />
            </label>
            <select className={small} value={o.unit} onChange={(e) => update(i, { unit: e.target.value as PriceUnit })}>
              {(Object.keys(PRICE_UNIT_LABEL) as PriceUnit[]).map((u) => (
                <option key={u} value={u}>
                  {PRICE_UNIT_LABEL[u].per}
                </option>
              ))}
            </select>
          </div>
          <input className={`${small} w-full`} placeholder="What's included, e.g. Kitchen, bathrooms, floors and windows" value={o.description ?? ""} onChange={(e) => update(i, { description: e.target.value })} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
            <label className="flex items-center gap-1.5">
              Minimum
              <input type="number" min={1} className={`${small} w-16`} value={o.minQuantity} onChange={(e) => update(i, { minQuantity: Math.max(1, Number(e.target.value) || 1) })} />
              {PRICE_UNIT_LABEL[o.unit].plural}
            </label>
            <label className="flex items-center gap-1.5">
              Takes about
              <input type="number" min={5} step={5} className={`${small} w-20`} value={o.durationMinutes} onChange={(e) => update(i, { durationMinutes: Math.max(5, Number(e.target.value) || 60) })} />
              min {o.unit !== "JOB" && o.unit !== "VISIT" ? `per ${PRICE_UNIT_LABEL[o.unit].noun}` : ""}
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={o.active} onChange={(e) => update(i, { active: e.target.checked })} /> Bookable
            </label>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="ml-auto font-medium text-red-700 hover:underline">
              Remove
            </button>
          </div>
        </div>
      ))}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {value.length < 30 && (
        <button type="button" onClick={() => onChange([...value, blankOffering()])} className="rounded-lg border border-navy-200 px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50">
          + Add a service
        </button>
      )}
    </div>
  );
}

export const DEFAULT_AVAILABILITY: Availability = {
  weekly: [1, 2, 3, 4, 5, 6].map((day) => ({ day, open: "08:00", close: "17:00" })),
  slotMinutes: 60,
  capacity: 1,
  blockedDates: [],
  leadHours: 2,
};

/** Weekly working hours, slot length, jobs at the same time and days off. */
export function AvailabilityEditor({ value, onChange }: { value: Availability; onChange: (v: Availability) => void }) {
  const dayRow = (d: number) => value.weekly.find((w) => w.day === d);
  const setDay = (d: number, patch: { open?: string; close?: string } | null) => {
    const others = value.weekly.filter((w) => w.day !== d);
    const cur = dayRow(d) ?? { day: d, open: "08:00", close: "17:00" };
    onChange({ ...value, weekly: patch === null ? others : [...others, { ...cur, ...patch }].sort((a, b) => a.day - b.day) });
  };
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const row = dayRow(d);
          return (
            <div key={d} className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex w-32 items-center gap-2">
                <input type="checkbox" checked={!!row} onChange={(e) => setDay(d, e.target.checked ? {} : null)} />
                {WEEKDAYS[d]}
              </label>
              {row ? (
                <>
                  <input type="time" className={small} value={row.open} onChange={(e) => setDay(d, { open: e.target.value })} />
                  <span className="text-slate-500">to</span>
                  <input type="time" className={small} value={row.close} onChange={(e) => setDay(d, { close: e.target.value })} />
                </>
              ) : (
                <span className="text-slate-400">Closed</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-800">Start times every</span>
          <select className={inputClass} value={value.slotMinutes} onChange={(e) => onChange({ ...value, slotMinutes: Number(e.target.value) })}>
            {[30, 60, 90, 120, 180, 240].map((m) => (
              <option key={m} value={m}>
                {m < 60 ? `${m} minutes` : `${m / 60} hour${m === 60 ? "" : "s"}`}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-800">Jobs at the same time</span>
          <input type="number" min={1} max={50} className={inputClass} value={value.capacity} onChange={(e) => onChange({ ...value, capacity: Math.max(1, Number(e.target.value) || 1) })} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-800">Notice needed (hours)</span>
          <input type="number" min={0} max={168} className={inputClass} value={value.leadHours} onChange={(e) => onChange({ ...value, leadHours: Math.max(0, Number(e.target.value) || 0) })} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-800">Days off</span>
        <input
          className={inputClass}
          placeholder="e.g. 2026-12-25, 2027-01-01"
          value={value.blockedDates.join(", ")}
          onChange={(e) => onChange({ ...value, blockedDates: e.target.value.split(/[,\s]+/).filter(Boolean) })}
        />
        <span className="mt-1 block text-xs text-slate-500">Dates (YYYY-MM-DD) when you don&apos;t take bookings.</span>
      </label>
    </div>
  );
}

export const blankProfile = (): StewardProfile => ({ skills: [], experienceYears: undefined, languages: ["English", "Swahili"], bringsSupplies: false, coverageKm: 10 });

/** Steward / technician profile shown on the listing. */
export function ProfileEditor({ value, onChange }: { value: StewardProfile; onChange: (v: StewardProfile) => void }) {
  const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm sm:col-span-2">
        <span className="mb-1 block font-medium text-slate-800">Skills</span>
        <input className={inputClass} value={value.skills.join(", ")} onChange={(e) => onChange({ ...value, skills: list(e.target.value) })} placeholder="Housekeeping, Laundry, Ironing" />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-800">Years of experience</span>
        <input type="number" min={0} max={60} className={inputClass} value={value.experienceYears ?? ""} onChange={(e) => onChange({ ...value, experienceYears: e.target.value === "" ? undefined : Number(e.target.value) })} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-800">Languages</span>
        <input className={inputClass} value={value.languages.join(", ")} onChange={(e) => onChange({ ...value, languages: list(e.target.value) })} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-800">How far you travel (km)</span>
        <input type="number" min={0} max={200} className={inputClass} value={value.coverageKm} onChange={(e) => onChange({ ...value, coverageKm: Number(e.target.value) || 0 })} />
      </label>
      <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
        <input type="checkbox" checked={value.bringsSupplies} onChange={(e) => onChange({ ...value, bringsSupplies: e.target.checked })} />
        I bring my own cleaning supplies
      </label>
    </div>
  );
}
