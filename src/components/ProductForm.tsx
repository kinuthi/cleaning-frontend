"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PRODUCT_CATEGORIES, PRODUCT_KIND_LABEL, VENDOR_OFFERS } from "@/lib/catalog";
import { getCurrentPosition } from "@/lib/geo";
import type { OwnerProduct, ProductInput, ProductKind } from "@/lib/types";
import { LocateIcon } from "./icons";
import { PhotoUploader } from "./commerce/PhotoUploader";
import { LocationPicker, PlaceSearchInput, useMapsEnabled } from "./maps";
import { ErrorBox, Field, Input, PrimaryButton, Textarea, inputClass } from "./ui";

/** Number inputs are kept as strings while editing. */
interface FormState {
  kind: ProductKind;
  name: string;
  category: string;
  brand: string;
  modelName: string;
  description: string;
  specs: string;
  photos: string[];
  price: string;
  unit: string;
  stock: string;
  condition: "" | "NEW" | "USED";
  warrantyMonths: string;
  rateDay: string;
  rateWeek: string;
  rateMonth: string;
  deposit: string;
  units: string;
  rentalTerms: string;
  pickup: boolean;
  offered: boolean;
  baseFee: string;
  perKm: string;
  radiusKm: string;
  leadDays: string;
  address: string;
  city: string;
  lat: number | null;
  lng: number | null;
}

const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));
const num = (s: string) => (s.trim() === "" ? null : Number(s));

function initialState(p: OwnerProduct | undefined, kind: ProductKind, loc?: { city?: string; address?: string; lat?: number; lng?: number }): FormState {
  return {
    kind: p?.kind ?? kind,
    name: p?.name ?? "",
    category: p?.category ?? "",
    brand: p?.brand ?? "",
    modelName: p?.modelName ?? "",
    description: p?.description ?? "",
    specs: p?.specs.join("\n") ?? "",
    photos: p?.photos ?? [],
    price: str(p?.price),
    unit: p?.unit ?? "",
    stock: str(p?.stock ?? 1),
    condition: p?.condition ?? "",
    warrantyMonths: str(p?.warrantyMonths),
    rateDay: str(p?.rates.day),
    rateWeek: str(p?.rates.week),
    rateMonth: str(p?.rates.month),
    deposit: str(p?.deposit ?? 0),
    units: str(p?.units ?? 1),
    rentalTerms: p?.rentalTerms ?? "",
    pickup: p?.delivery.pickup ?? true,
    offered: p?.delivery.offered ?? true,
    baseFee: str(p?.delivery.baseFee ?? 0),
    perKm: str(p?.delivery.perKm ?? 0),
    radiusKm: str(p?.delivery.radiusKm ?? 0),
    leadDays: str(p?.delivery.leadDays ?? 1),
    address: p?.address ?? loc?.address ?? "",
    city: p?.city ?? loc?.city ?? "",
    lat: p?.lat ?? loc?.lat ?? null,
    lng: p?.lng ?? loc?.lng ?? null,
  };
}

export function ProductForm({ product, initialKind }: { product?: OwnerProduct; initialKind?: ProductKind }) {
  const { token, user } = useAuth();
  const router = useRouter();
  const mapsEnabled = useMapsEnabled();
  const allowedKinds: ProductKind[] =
    user?.role === "ADMIN" || !user?.vendorType ? ["RENT_MACHINE", "SALE_MACHINE", "DETERGENT"] : VENDOR_OFFERS[user.vendorType].products;
  const startKind = product?.kind ?? (initialKind && allowedKinds.includes(initialKind) ? initialKind : allowedKinds[0] ?? "RENT_MACHINE");
  const [form, setForm] = useState<FormState>(() => initialState(product, startKind, user?.location));
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const err = (k: string) => errors[k]?.[0];
  const point = form.lat !== null && form.lng !== null ? { lat: form.lat, lng: form.lng } : null;
  const rental = form.kind === "RENT_MACHINE";
  const machine = form.kind !== "DETERGENT";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!point) {
      setError("Set where the product is kept on the map, so delivery can be worked out.");
      return;
    }
    setBusy(true);
    setError("");
    setErrors({});
    const body: ProductInput = {
      kind: form.kind,
      name: form.name,
      category: form.category,
      brand: form.brand,
      modelName: form.modelName,
      description: form.description,
      specs: form.specs.split("\n").map((s) => s.trim()).filter(Boolean),
      photos: form.photos,
      price: num(form.price),
      unit: form.unit,
      stock: num(form.stock) ?? 0,
      condition: form.condition || null,
      warrantyMonths: num(form.warrantyMonths),
      rates: { day: num(form.rateDay), week: num(form.rateWeek), month: num(form.rateMonth) },
      deposit: num(form.deposit) ?? 0,
      units: num(form.units) ?? 1,
      rentalTerms: form.rentalTerms,
      delivery: {
        pickup: form.pickup,
        offered: form.offered,
        baseFee: num(form.baseFee) ?? 0,
        perKm: num(form.perKm) ?? 0,
        radiusKm: num(form.radiusKm) ?? 0,
        leadDays: num(form.leadDays) ?? 0,
      },
      address: form.address,
      city: form.city,
      lat: point.lat,
      lng: point.lng,
    };
    try {
      if (product) await api(`/me/products/${product.id}`, { method: "PUT", body, token });
      else await api("/me/products", { method: "POST", body, token });
      router.push("/owner/products");
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.details) setErrors(e.details);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section title="What are you listing?">
        {product ? (
          <p className="text-sm text-slate-700">
            <span className="font-medium">{PRODUCT_KIND_LABEL[product.kind]}</span> (can&apos;t be changed)
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-3">
            {allowedKinds.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={form.kind === k}
                onClick={() => setForm((f) => ({ ...f, kind: k, category: "" }))}
                className={`rounded-lg border p-3 text-left text-sm font-medium transition ${
                  form.kind === k ? "border-navy-600 bg-navy-50 text-navy-900 ring-1 ring-navy-600" : "border-slate-200 text-slate-700 hover:border-navy-200"
                }`}
              >
                {PRODUCT_KIND_LABEL[k]}
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={machine ? "Machine name" : "Product name"} error={err("name")}>
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
              minLength={2}
              placeholder={machine ? "e.g. Kärcher B 40 walk-behind scrubber" : "e.g. Pine floor cleaner"}
            />
          </Field>
          <Field label="Category" error={err("category")}>
            <Input value={form.category} onChange={(e) => set("category", e.target.value)} list="product-categories" required minLength={2} placeholder="Choose or type" />
            <datalist id="product-categories">
              {PRODUCT_CATEGORIES[form.kind].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          {machine && (
            <>
              <Field label="Brand (optional)" error={err("brand")}>
                <Input value={form.brand} onChange={(e) => set("brand", e.target.value)} />
              </Field>
              <Field label="Model (optional)" error={err("modelName")}>
                <Input value={form.modelName} onChange={(e) => set("modelName", e.target.value)} />
              </Field>
            </>
          )}
        </div>
        <Field label="Description" error={err("description")}>
          <Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label={machine ? "Specifications" : "Key details"} hint="One per line, e.g. Tank: 40 L" error={err("specs")}>
          <Textarea rows={4} value={form.specs} onChange={(e) => set("specs", e.target.value)} />
        </Field>
      </Section>

      <Section title={rental ? "Rental pricing" : "Price & stock"}>
        {rental ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Per day (KSh)" error={err("rates")}>
                <Input type="number" min={0} value={form.rateDay} onChange={(e) => set("rateDay", e.target.value)} />
              </Field>
              <Field label="Per week (KSh)">
                <Input type="number" min={0} value={form.rateWeek} onChange={(e) => set("rateWeek", e.target.value)} />
              </Field>
              <Field label="Per month (KSh)">
                <Input type="number" min={0} value={form.rateMonth} onChange={(e) => set("rateMonth", e.target.value)} />
              </Field>
            </div>
            <p className="-mt-2 text-xs text-slate-500">Leave a rate empty if you don&apos;t rent for that period.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Refundable deposit (KSh)" error={err("deposit")}>
                <Input type="number" min={0} value={form.deposit} onChange={(e) => set("deposit", e.target.value)} />
              </Field>
              <Field label="Identical units available" hint="How many can be out on rent at once" error={err("units")}>
                <Input type="number" min={1} value={form.units} onChange={(e) => set("units", e.target.value)} />
              </Field>
            </div>
            <Field label="Rental terms" hint="Shown to customers before they order, e.g. care, damage and late-return rules" error={err("rentalTerms")}>
              <Textarea rows={4} value={form.rentalTerms} onChange={(e) => set("rentalTerms", e.target.value)} />
            </Field>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (KSh)" error={err("price")}>
              <Input type="number" min={1} value={form.price} onChange={(e) => set("price", e.target.value)} required />
            </Field>
            {form.kind === "DETERGENT" && (
              <Field label="Pack size" hint="e.g. 5 L, 1 kg, carton of 12" error={err("unit")}>
                <Input value={form.unit} onChange={(e) => set("unit", e.target.value)} />
              </Field>
            )}
            <Field label="In stock" error={err("stock")}>
              <Input type="number" min={0} value={form.stock} onChange={(e) => set("stock", e.target.value)} required />
            </Field>
            {form.kind === "SALE_MACHINE" && (
              <>
                <Field label="Condition" error={err("condition")}>
                  <select value={form.condition} onChange={(e) => set("condition", e.target.value as FormState["condition"])} className={inputClass} required>
                    <option value="">Choose…</option>
                    <option value="NEW">New</option>
                    <option value="USED">Used</option>
                  </select>
                </Field>
                <Field label="Warranty (months, optional)" error={err("warrantyMonths")}>
                  <Input type="number" min={0} value={form.warrantyMonths} onChange={(e) => set("warrantyMonths", e.target.value)} />
                </Field>
              </>
            )}
          </div>
        )}
      </Section>

      <Section title="Delivery & pickup">
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.offered} onChange={(e) => set("offered", e.target.checked)} className="size-4 accent-navy-700" />
            I deliver
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.pickup} onChange={(e) => set("pickup", e.target.checked)} className="size-4 accent-navy-700" />
            Customers can pick up
          </label>
        </div>
        {err("delivery") && <p className="text-sm text-red-600">{err("delivery")}</p>}
        {form.offered && (
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Base fee (KSh)">
              <Input type="number" min={0} value={form.baseFee} onChange={(e) => set("baseFee", e.target.value)} />
            </Field>
            <Field label="Plus per km (KSh)">
              <Input type="number" min={0} value={form.perKm} onChange={(e) => set("perKm", e.target.value)} />
            </Field>
            <Field label="Max distance (km)" hint="0 = anywhere">
              <Input type="number" min={0} value={form.radiusKm} onChange={(e) => set("radiusKm", e.target.value)} />
            </Field>
            <Field label="Days to deliver">
              <Input type="number" min={0} value={form.leadDays} onChange={(e) => set("leadDays", e.target.value)} />
            </Field>
          </div>
        )}
      </Section>

      <Section title="Where it's kept">
        {mapsEnabled && (
          <Field label="Search the address" hint="Pick a result, then drag the pin to the exact spot">
            <PlaceSearchInput
              placeholder="Building, street or area"
              onSelect={(p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng, address: p.address, city: p.city ?? f.city }))}
            />
          </Field>
        )}
        <LocationPicker value={point} onChange={(p) => setForm((f) => ({ ...f, lat: p.lat, lng: p.lng }))} className="h-72" />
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
          <Field label="Address (shared with customers after you accept)" error={err("address")}>
            <Input value={form.address} onChange={(e) => set("address", e.target.value)} required />
          </Field>
          <Field label="Town / city" hint="Shown on the product page" error={err("city")}>
            <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Photos">
        <PhotoUploader value={form.photos} onChange={(v) => set("photos", v)} />
        {err("photos") && <p className="text-xs text-red-600">{err("photos")}</p>}
      </Section>

      <ErrorBox message={error} />
      <div className="flex items-center gap-3">
        <PrimaryButton disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Submit for review"}</PrimaryButton>
        <p className="text-xs text-slate-500">Products are reviewed by our team before customers can order them.</p>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-medium text-navy-900">{title}</h2>
      {children}
    </section>
  );
}
