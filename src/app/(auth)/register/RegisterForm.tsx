"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LocationField } from "@/components/LocationField";
import { PasswordInput, PasswordStrength } from "@/components/PasswordInput";
import { ErrorBox, Field, Input } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";
import type { UserLocation, VendorType } from "@/lib/types";

type AccountType = "CUSTOMER" | "VENDOR";

const VENDOR_OPTIONS: { value: VendorType; label: string; text: string; open: boolean }[] = [
  { value: "CLEANING_COMPANY", label: "Cleaning company", text: "Homes, offices, carpets, fumigation", open: true },
  { value: "LAUNDROMAT", label: "Laundromat", text: "Wash & fold, dry cleaning, ironing", open: true },
  { value: "STEWARD", label: "Cleaning steward", text: "Independent cleaner or housekeeper", open: true },
  { value: "MACHINE_OWNER", label: "Machine rental or sales", text: "Scrubbers, extractors, vacuums", open: false },
  { value: "DETERGENT_SUPPLIER", label: "Detergent supplier", text: "Chemicals and cleaning supplies", open: false },
  { value: "REPAIR_TECHNICIAN", label: "Repair technician", text: "Servicing cleaning machines", open: false },
];

export function RegisterForm() {
  const { register } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const params = useSearchParams();
  const [accountType, setAccountType] = useState<AccountType>(params.get("as") === "vendor" ? "VENDOR" : "CUSTOMER");
  const [vendorType, setVendorType] = useState<VendorType | null>(null);
  const [location, setLocation] = useState<UserLocation>({ city: "" });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [busy, setBusy] = useState(false);

  const isVendor = accountType === "VENDOR";

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900">Create your account</h1>
      <p className="mt-2 text-slate-600">
        {isVendor
          ? "Offer your cleaning services to customers near you. Your account is reviewed before you go live."
          : "Find, compare and book trusted cleaning services near you."}
      </p>

      {/* Account type */}
      <div role="radiogroup" aria-label="Account type" className="mt-6 grid grid-cols-2 gap-3">
        {(
          [
            ["CUSTOMER", "I need cleaning", "Book cleaners, laundry and more"],
            ["VENDOR", "I offer cleaning", "List my business or services"],
          ] as const
        ).map(([value, title, text]) => {
          const active = accountType === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setAccountType(value)}
              className={`rounded-xl border-2 p-4 text-left transition ${
                active ? "border-sun-400 bg-sun-100/60" : "border-slate-200 hover:border-navy-200"
              }`}
            >
              <span className="block font-semibold text-navy-900">{title}</span>
              <span className="mt-0.5 block text-xs text-slate-600">{text}</span>
            </button>
          );
        })}
      </div>

      <form
        className="mt-6 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (isVendor && !vendorType) {
            setFieldErrors({ vendorType: ["Choose what your business offers"] });
            return;
          }
          setBusy(true);
          setError("");
          setFieldErrors({});
          const base = {
            name: String(form.get("name")),
            email: String(form.get("email")),
            phone: String(form.get("phone")),
            password,
          };
          try {
            const user = await register(
              isVendor
                ? { ...base, accountType: "VENDOR", vendorType: vendorType!, location: location.city ? location : undefined }
                : { ...base, accountType: "CUSTOMER", location },
            );
            const first = user.name.split(" ")[0];
            toast(
              isVendor
                ? { title: `Account created. Welcome, ${first}!`, message: "Now add your business details.", tone: "success" }
                : { title: `Welcome, ${first}!`, message: "Find cleaning services near you.", tone: "success" },
            );
            router.push(isVendor ? "/owner/new" : homeFor(user.role));
          } catch (err) {
            setError((err as Error).message);
            if (err instanceof ApiError && err.details) setFieldErrors(err.details);
            setBusy(false);
          }
        }}
      >
        {isVendor && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-800">What do you offer?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {VENDOR_OPTIONS.map((o) => {
                const active = vendorType === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    disabled={!o.open}
                    aria-pressed={active}
                    onClick={() => setVendorType(o.value)}
                    className={`rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-55 ${
                      active ? "border-navy-600 bg-navy-50 ring-1 ring-navy-600" : "border-slate-200 enabled:hover:border-navy-200"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2 text-sm font-medium text-navy-900">
                      {o.label}
                      {!o.open && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">Soon</span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">{o.text}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.vendorType?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.vendorType[0]}</p>}
          </fieldset>
        )}

        <Field label={isVendor && vendorType !== "STEWARD" ? "Contact person's full name" : "Your full name"} error={fieldErrors.name?.[0]}>
          <Input name="name" autoComplete="name" placeholder="Jane Wanjiku" required minLength={2} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email address" error={fieldErrors.email?.[0]}>
            <Input name="email" type="email" autoComplete="email" placeholder="you@example.co.ke" required />
          </Field>
          <Field label="Phone number" error={fieldErrors.phone?.[0]}>
            <Input name="phone" type="tel" autoComplete="tel" placeholder="0712 345 678" required minLength={9} />
          </Field>
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-800">
            {isVendor ? "Where are you based? (optional)" : "Your location"}
          </span>
          <LocationField value={location} onChange={setLocation} error={fieldErrors.location?.[0]} />
        </div>

        <Field label="Password" error={fieldErrors.password?.[0]}>
          <PasswordInput
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordStrength value={password} />
        </Field>
        <ErrorBox message={error} />
        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-700 py-3 font-medium text-white shadow-sm transition hover:bg-navy-800 disabled:opacity-60"
        >
          {busy && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
          {busy ? "Creating account…" : isVendor ? "Create vendor account" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-navy-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
