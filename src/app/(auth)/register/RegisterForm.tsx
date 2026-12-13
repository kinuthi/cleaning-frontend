"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LocationField } from "@/components/LocationField";
import { PasswordInput, PasswordStrength } from "@/components/PasswordInput";
import { StepNav, Steps } from "@/components/Steps";
import { ErrorBox, Field, Input } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/links";
import { useNotifications } from "@/lib/notifications";
import { VENDOR_OFFERS } from "@/lib/catalog";
import type { UserLocation, VendorType } from "@/lib/types";

type AccountType = "CUSTOMER" | "VENDOR";

const VENDOR_OPTIONS: { value: VendorType; label: string; text: string }[] = [
  { value: "CLEANING_COMPANY", label: "Cleaning company", text: "Homes, offices, carpets, fumigation" },
  { value: "LAUNDROMAT", label: "Laundromat", text: "Wash & fold, dry cleaning, ironing" },
  { value: "STEWARD", label: "Cleaning steward", text: "Independent cleaner or housekeeper" },
  { value: "MACHINE_OWNER", label: "Machine rental or sales", text: "Scrubbers, extractors, vacuums" },
  { value: "DETERGENT_SUPPLIER", label: "Detergent supplier", text: "Chemicals and cleaning supplies" },
  { value: "REPAIR_TECHNICIAN", label: "Repair technician", text: "Servicing cleaning machines" },
];

const STEPS = ["Account type", "Your details", "Location & password"];
// Which step each API field lives on, so a server error sends the user back to it.
const FIELD_STEP: Record<string, number> = { vendorType: 0, name: 1, email: 1, phone: 1, location: 2, password: 2 };

/** Sign-up in three short steps: who you are, contact details, then location and password. */
export function RegisterForm() {
  const { register } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [step, setStep] = useState(0);
  const [accountType, setAccountType] = useState<AccountType>(params.get("as") === "vendor" ? "VENDOR" : "CUSTOMER");
  const [vendorType, setVendorType] = useState<VendorType | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState<UserLocation>({ city: "" });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [busy, setBusy] = useState(false);

  const isVendor = accountType === "VENDOR";
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const phoneOk = phone.replace(/\D/g, "").length >= 9;

  const go = (i: number) => {
    setError("");
    setStep(i);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) return;
    setBusy(true);
    setError("");
    setFieldErrors({});
    const base = { name, email, phone, password };
    try {
      const user = await register(
        isVendor
          ? { ...base, accountType: "VENDOR", vendorType: vendorType!, location: location.city ? location : undefined }
          : { ...base, accountType: "CUSTOMER", location },
      );
      const first = user.name.split(" ")[0];
      const sellsProducts = isVendor && VENDOR_OFFERS[vendorType!].products.length > 0;
      toast(
        isVendor
          ? { title: `Account created. Welcome, ${first}!`, message: sellsProducts ? "Now add your first product." : "Now add your business and prices.", tone: "success" }
          : { title: `Welcome, ${first}!`, message: "Find cleaning services near you.", tone: "success" },
      );
      router.push(isVendor ? (sellsProducts ? "/owner/products/new" : "/owner/new") : (next ?? homeFor(user.role)));
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ApiError && err.details) {
        setFieldErrors(err.details);
        const steps = Object.keys(err.details).map((k) => FIELD_STEP[k.split(".")[0]] ?? 2);
        if (steps.length) setStep(Math.min(...steps));
      }
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900">Create your account</h1>
      <p className="mt-2 text-slate-600">
        {isVendor ? "Offer your cleaning services to customers near you." : "Find, compare and book trusted cleaning services near you."}
      </p>

      <div className="mt-6">
        <Steps steps={STEPS} current={step} onGo={go} />
      </div>

      <form className="mt-6 space-y-5" onSubmit={submit}>
        {step === 0 && (
          <>
            <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-3">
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
                    className={`rounded-xl border-2 p-4 text-left transition ${active ? "border-sun-400 bg-sun-100/60" : "border-slate-200 hover:border-navy-200"}`}
                  >
                    <span className="block font-semibold text-navy-900">{title}</span>
                    <span className="mt-0.5 block text-xs text-slate-600">{text}</span>
                  </button>
                );
              })}
            </div>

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
                        aria-pressed={active}
                        onClick={() => setVendorType(o.value)}
                        className={`rounded-lg border p-3 text-left transition ${active ? "border-navy-600 bg-navy-50 ring-1 ring-navy-600" : "border-slate-200 hover:border-navy-200"}`}
                      >
                        <span className="block text-sm font-medium text-navy-900">{o.label}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">{o.text}</span>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.vendorType?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.vendorType[0]}</p>}
              </fieldset>
            )}
            <StepNav onNext={() => go(1)} nextDisabled={isVendor && !vendorType} />
          </>
        )}

        {step === 1 && (
          <>
            <Field label={isVendor && vendorType !== "STEWARD" ? "Contact person's full name" : "Your full name"} error={fieldErrors.name?.[0]}>
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Jane Wanjiku" autoFocus />
            </Field>
            <Field label="Email address" error={fieldErrors.email?.[0]}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.co.ke" />
            </Field>
            <Field
              label="Phone number"
              hint={isVendor ? "Used for your account and M-Pesa payouts" : "Used for M-Pesa payments and booking updates"}
              error={fieldErrors.phone?.[0]}
            >
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="0712 345 678" />
            </Field>
            <StepNav onBack={() => go(0)} onNext={() => go(2)} nextDisabled={name.trim().length < 2 || !emailOk || !phoneOk} />
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-800">{isVendor ? "Where are you based? (optional)" : "Your location"}</span>
              <LocationField value={location} onChange={setLocation} error={fieldErrors.location?.[0]} />
              {!isVendor && <span className="mt-1 block text-xs text-slate-500">We use this to show cleaners near you. You can change it anytime.</span>}
            </div>
            <Field label="Password" error={fieldErrors.password?.[0]}>
              <PasswordInput autoComplete="new-password" placeholder="At least 8 characters" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
              <PasswordStrength value={password} />
            </Field>
            <ErrorBox message={error} />
            <StepNav
              onBack={() => go(1)}
              submit
              busy={busy}
              nextDisabled={password.length < 8 || (!isVendor && !location.city)}
              nextLabel={busy ? "Creating account…" : isVendor ? "Create vendor account" : "Create account"}
            />
          </>
        )}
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
