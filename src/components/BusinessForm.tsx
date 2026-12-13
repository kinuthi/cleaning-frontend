"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getCurrentPosition } from "@/lib/geo";
import { hoursSummary, VENDOR_OFFERS } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/links";
import type { Availability, BusinessInput, OwnerBusiness, StewardProfile } from "@/lib/types";
import { PhotoUploader } from "./commerce/PhotoUploader";
import { AvailabilityEditor, DEFAULT_AVAILABILITY, OfferingsEditor, ProfileEditor, blankOffering, blankProfile, type OfferingDraft } from "./OfferingsEditor";
import { LocateIcon } from "./icons";
import { LocationPicker, PlaceSearchInput, useMapsEnabled } from "./maps";
import { StepNav, Steps } from "./Steps";
import { ErrorBox, Field, Input, Textarea, inputClass } from "./ui";

type FormState = Omit<BusinessInput, "services" | "hours" | "lat" | "lng" | "offerings" | "profile" | "availability"> & {
  lat: number | null;
  lng: number | null;
  offerings: OfferingDraft[];
  profile: StewardProfile;
  availability: Availability;
};

const STEPS = ["Business details", "Services & prices", "When customers can book", "Contact & location"];
// Which step each API field is edited on, so a server error opens the right step.
const FIELD_STEP: Record<string, number> = {
  name: 0,
  category: 0,
  description: 0,
  photos: 0,
  offerings: 1,
  profile: 1,
  availability: 2,
  phone: 3,
  whatsapp: 3,
  email: 3,
  website: 3,
  address: 3,
  city: 3,
  lat: 3,
  lng: 3,
};

const defaultUnit = (c: FormState["category"]) => (c === "STEWARD" ? "HOUR" : c === "REPAIR" ? "VISIT" : c === "LAUNDROMAT" ? "KG" : "JOB");

const fromBusiness = (b?: OwnerBusiness, defaultCategory: FormState["category"] = "CLEANING"): FormState => ({
  name: b?.name ?? "",
  category: b?.category ?? defaultCategory,
  description: b?.description ?? "",
  phone: b?.phone ?? "",
  whatsapp: b?.whatsapp ?? "",
  email: b?.email ?? "",
  website: b?.website ?? "",
  address: b?.address ?? "",
  city: b?.city ?? "",
  lat: b?.lat ?? null,
  lng: b?.lng ?? null,
  photos: b?.photos ?? [],
  // Older listings only had a list of service names: turn them into services to price.
  offerings: b?.offerings.length
    ? b.offerings.map((o) => ({ ...o, description: o.description ?? "" }))
    : b?.services.length
      ? b.services.map((name) => ({ ...blankOffering(defaultUnit(b.category)), name, price: 0 }))
      : [blankOffering(defaultUnit(defaultCategory))],
  profile: b?.profile ? { ...blankProfile(), ...b.profile } : blankProfile(),
  availability: b?.availability ? { ...DEFAULT_AVAILABILITY, ...b.availability } : DEFAULT_AVAILABILITY,
});

/** Add or edit a service listing in four steps. When editing, every step can be opened and saved. */
export function BusinessForm({ business }: { business?: OwnerBusiness }) {
  const { token, user } = useAuth();
  const router = useRouter();
  const vendorCategories = user?.vendorType ? VENDOR_OFFERS[user.vendorType].services : [];
  const mapsEnabled = useMapsEnabled();
  const editing = !!business;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(() => fromBusiness(business, vendorCategories[0]));
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sameAsPhone, setSameAsPhone] = useState(!business?.whatsapp || business.whatsapp === business.phone);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (k: string) => errors[k]?.[0] ?? Object.entries(errors).find(([key]) => key.startsWith(`${k}.`))?.[1]?.[0];
  const point = form.lat !== null && form.lng !== null ? { lat: form.lat, lng: form.lng } : null;
  const withProfile = form.category === "STEWARD" || form.category === "REPAIR";

  // What still blocks each step.
  const problems = [
    form.name.trim().length < 2 ? "Enter the name customers will see." : "",
    form.offerings.length === 0
      ? "Add at least one service with a price."
      : form.offerings.some((o) => o.name.trim().length < 2 || !(o.price > 0))
        ? "Every service needs a name and a price."
        : "",
    form.availability.weekly.length === 0 ? "Choose at least one working day." : form.availability.weekly.some((w) => w.open >= w.close) ? "Closing time must be after opening time." : "",
    form.phone.replace(/\D/g, "").length < 9 ? "Enter your phone number." : !point ? "Set your location on the map." : form.address.trim().length < 3 ? "Enter your address." : "",
  ];

  const go = (i: number) => {
    setError("");
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const nextStep = () => {
    if (problems[step]) return setError(problems[step]);
    go(step + 1);
  };

  const save = async () => {
    const firstBad = problems.findIndex(Boolean);
    if (firstBad >= 0) {
      go(firstBad);
      setError(problems[firstBad]);
      return;
    }
    setBusy(true);
    setError("");
    setErrors({});
    const offerings = form.offerings.map((o) => ({ ...o, name: o.name.trim(), description: o.description?.trim() ?? "" }));
    const body: BusinessInput = {
      ...form,
      lat: point!.lat,
      lng: point!.lng,
      whatsapp: sameAsPhone ? form.phone : form.whatsapp,
      // The short service list and opening hours shown on cards come from the priced services and weekly hours.
      services: offerings.filter((o) => o.active).map((o) => o.name).slice(0, 30),
      hours: hoursSummary(form.availability.weekly),
      offerings,
      profile: withProfile ? form.profile : undefined,
    };
    try {
      if (business) await api(`/me/businesses/${business.id}`, { method: "PATCH", body, token });
      else await api("/me/businesses", { method: "POST", body, token });
      router.push("/owner/listings");
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.details) {
        setErrors(e.details);
        const steps = Object.keys(e.details).map((k) => FIELD_STEP[k.split(".")[0]] ?? 0);
        if (steps.length) setStep(Math.min(...steps));
      }
      setBusy(false);
    }
  };

  const last = step === STEPS.length - 1;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (last) save();
        else nextStep();
      }}
      className="space-y-6"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Steps steps={STEPS} current={step} onGo={go} allowAll={editing} />
      </div>

      {step === 0 && (
        <Section title="Business details" hint="Tell customers who you are.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.category === "STEWARD" ? "Your name (as customers will see it)" : "Business name"} error={err("name")}>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} autoFocus />
            </Field>
            <Field label="Type of business" error={err("category")}>
              <select value={form.category} onChange={(e) => set("category", e.target.value as FormState["category"])} className={inputClass}>
                {(Object.keys(CATEGORY_LABEL) as FormState["category"][]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="About your business" hint="What makes you good at what you do? Areas you cover, experience, equipment." error={err("description")}>
            <Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-800">Photos (optional)</span>
            <PhotoUploader value={form.photos} onChange={(v) => set("photos", v)} />
            {err("photos") && <p className="text-xs text-red-600">{err("photos")}</p>}
          </div>
        </Section>
      )}

      {step === 1 && (
        <>
          <Section title="Services & prices" hint="Customers choose from these when they book. Add a short description so they know what's included.">
            <OfferingsEditor value={form.offerings} onChange={(v) => set("offerings", v)} error={err("offerings")} />
            <p className="text-xs text-slate-500">The platform keeps a commission on each paid booking. You see your share on every booking.</p>
          </Section>
          {withProfile && (
            <Section title={form.category === "STEWARD" ? "Your steward profile" : "Your technician profile"}>
              <ProfileEditor value={form.profile} onChange={(v) => set("profile", v)} />
            </Section>
          )}
        </>
      )}

      {step === 2 && (
        <Section title="When customers can book" hint="Customers can only pick times inside these hours.">
          <AvailabilityEditor value={form.availability} onChange={(v) => set("availability", v)} />
          <p className="text-xs text-slate-500">Shown on your listing as: {hoursSummary(form.availability.weekly) || "—"}</p>
        </Section>
      )}

      {step === 3 && (
        <>
          <Section title="Contact" hint="Once you're verified, these are shared with customers only after they pay for a booking.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" error={err("phone")}>
                <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0712 345 678" />
              </Field>
              <Field label="WhatsApp number" error={err("whatsapp")}>
                <Input type="tel" value={sameAsPhone ? form.phone : form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} disabled={sameAsPhone} placeholder="0712 345 678" />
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
                <PlaceSearchInput placeholder="Building, street or area" onSelect={(p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng, address: p.address, city: p.city ?? f.city }))} />
              </Field>
            )}
            <LocationPicker value={point} onChange={(p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng }))} className="h-80" />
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
              <span className="text-slate-500">{point ? `Pin: ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}` : "No location set yet"}</span>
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
                <Input value={form.address} onChange={(e) => set("address", e.target.value)} />
              </Field>
              <Field label="Town / city" error={err("city")}>
                <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
              </Field>
            </div>
          </Section>
        </>
      )}

      <ErrorBox message={error} />
      <StepNav
        onBack={step > 0 ? () => go(step - 1) : undefined}
        submit
        busy={busy && last}
        nextLabel={last ? (busy ? "Saving…" : editing ? "Save changes" : "Submit for review") : "Continue"}
        extra={
          editing && !last ? (
            <button type="button" onClick={save} disabled={busy} className="rounded-lg border border-navy-200 px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50 disabled:opacity-60">
              {busy ? "Saving…" : "Save changes"}
            </button>
          ) : undefined
        }
      />
      {last && !editing && <p className="text-xs text-slate-500">Listings are reviewed by our team before they appear in search.</p>}
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-medium text-navy-900">{title}</h2>
        {hint && <p className="mt-0.5 text-sm text-slate-600">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
