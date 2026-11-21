"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getCurrentPosition } from "@/lib/geo";
import type { BusinessInput, OwnerBusiness } from "@/lib/types";
import { LocateIcon } from "./icons";
import { LocationPicker, PlaceSearchInput, useMapsEnabled } from "./maps";
import { ErrorBox, Field, Input, PrimaryButton, Textarea, inputClass } from "./ui";

type FormState = Omit<BusinessInput, "services" | "photos" | "lat" | "lng"> & {
  services: string;
  photos: string;
  lat: number | null;
  lng: number | null;
};

const fromBusiness = (b?: OwnerBusiness): FormState => ({
  name: b?.name ?? "",
  category: b?.category ?? "CLEANING",
  services: b?.services.join(", ") ?? "",
  description: b?.description ?? "",
  phone: b?.phone ?? "",
  whatsapp: b?.whatsapp ?? "",
  email: b?.email ?? "",
  website: b?.website ?? "",
  address: b?.address ?? "",
  city: b?.city ?? "",
  lat: b?.lat ?? null,
  lng: b?.lng ?? null,
  hours: b?.hours ?? "",
  photos: b?.photos.join("\n") ?? "",
});

export function BusinessForm({ business }: { business?: OwnerBusiness }) {
  const { token } = useAuth();
  const router = useRouter();
  const mapsEnabled = useMapsEnabled();
  const [form, setForm] = useState<FormState>(() => fromBusiness(business));
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sameAsPhone, setSameAsPhone] = useState(!business?.whatsapp || business.whatsapp === business.phone);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (k: string) => errors[k]?.[0];
  const point = form.lat !== null && form.lng !== null ? { lat: form.lat, lng: form.lng } : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!point) {
      setError("Set your business location on the map.");
      return;
    }
    setBusy(true);
    setError("");
    setErrors({});
    const body: BusinessInput = {
      ...form,
      lat: point.lat,
      lng: point.lng,
      whatsapp: sameAsPhone ? form.phone : form.whatsapp,
      services: form.services.split(",").map((s) => s.trim()).filter(Boolean),
      photos: form.photos.split(/\s+/).map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (business) await api(`/me/businesses/${business.id}`, { method: "PATCH", body, token });
      else await api("/me/businesses", { method: "POST", body, token });
      router.push("/owner");
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.details) setErrors(e.details);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section title="Business details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Business name" error={err("name")}>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </Field>
          <Field label="Type of business" error={err("category")}>
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value as FormState["category"])}
              className={inputClass}
            >
              <option value="CLEANING">Cleaning company</option>
              <option value="LAUNDROMAT">Laundromat</option>
            </select>
          </Field>
        </div>
        <Field label="Services" hint="Separate with commas, e.g. Home cleaning, Sofa cleaning, Fumigation" error={err("services")}>
          <Input value={form.services} onChange={(e) => set("services", e.target.value)} />
        </Field>
        <Field label="Description" error={err("description")}>
          <Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="Opening hours" hint="e.g. Mon–Sat 7:00–18:00" error={err("hours")}>
          <Input value={form.hours} onChange={(e) => set("hours", e.target.value)} />
        </Field>
      </Section>

      <Section title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone number" hint="Customers will call this number" error={err("phone")}>
            <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0712 345 678" required />
          </Field>
          <Field label="WhatsApp number" error={err("whatsapp")}>
            <Input
              type="tel"
              value={sameAsPhone ? form.phone : form.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
              disabled={sameAsPhone}
              placeholder="0712 345 678"
            />
            <span className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={sameAsPhone} onChange={(e) => setSameAsPhone(e.target.checked)} />
              Same as phone number
            </span>
          </Field>
          <Field label="Email (optional)" error={err("email")}>
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label="Website (optional)" error={err("website")}>
            <Input type="url" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" />
          </Field>
        </div>
      </Section>

      <Section title="Location">
        {mapsEnabled && (
          <Field label="Search your address" hint="Pick a result, then drag the pin to your exact spot">
            <PlaceSearchInput
              placeholder="Building, street or area"
              onSelect={(p) =>
                setForm((f) => ({ ...f, lat: p.lat, lng: p.lng, address: p.address, city: p.city ?? f.city }))
              }
            />
          </Field>
        )}
        <LocationPicker
          value={point}
          onChange={(p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng }))}
          className="h-80"
        />
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() =>
              getCurrentPosition()
                .then((p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng })))
                .catch((e: Error) => setError(e.message))
            }
            className="inline-flex items-center gap-2 rounded-lg border border-navy-200 px-3 py-2 font-medium text-navy-800 hover:bg-navy-50"
          >
            <LocateIcon /> Use my current location
          </button>
          <span className="text-slate-500">
            {point ? `Pin: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}` : "No location set yet"}
          </span>
        </div>
        {!mapsEnabled && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Latitude">
              <Input type="number" step="any" value={form.lat ?? ""} onChange={(e) => set("lat", e.target.value === "" ? null : Number(e.target.value))} />
            </Field>
            <Field label="Longitude">
              <Input type="number" step="any" value={form.lng ?? ""} onChange={(e) => set("lng", e.target.value === "" ? null : Number(e.target.value))} />
            </Field>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label="Address shown to customers" error={err("address")}>
            <Input value={form.address} onChange={(e) => set("address", e.target.value)} required />
          </Field>
          <Field label="Town / city" error={err("city")}>
            <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Photos (optional)">
        <Field label="Photo links" hint="One image URL per line (up to 10)" error={err("photos")}>
          <Textarea rows={3} value={form.photos} onChange={(e) => set("photos", e.target.value)} placeholder="https://…" />
        </Field>
      </Section>

      <ErrorBox message={error} />
      <div className="flex items-center gap-3">
        <PrimaryButton disabled={busy}>{busy ? "Saving…" : business ? "Save changes" : "Submit for review"}</PrimaryButton>
        <p className="text-xs text-slate-500">Listings are reviewed by our team before they appear in search.</p>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-medium text-navy-900">{title}</h2>
      {children}
    </section>
  );
}
