"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordInput, PasswordStrength } from "@/components/PasswordInput";
import { ErrorBox, Field, Input } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";

export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");

  return (
    <>
      <span className="inline-flex rounded-full bg-sun-100 px-3 py-1 text-xs font-medium text-amber-800">Free for businesses</span>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">List your business</h1>
      <p className="mt-2 text-slate-600">Create your owner account. You&apos;ll add your cleaning company or laundromat next.</p>

      <form
        className="mt-8 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          setError("");
          setFieldErrors({});
          try {
            const user = await register({
              name: String(form.get("name")),
              email: String(form.get("email")),
              phone: String(form.get("phone") || "") || undefined,
              password,
            });
            toast({ title: `Account created. Welcome, ${user.name.split(" ")[0]}!`, message: "Now add your business details.", tone: "success" });
            router.push("/owner/new");
          } catch (err) {
            setError((err as Error).message);
            if (err instanceof ApiError && err.details) setFieldErrors(err.details);
            setBusy(false);
          }
        }}
      >
        <Field label="Your full name" error={fieldErrors.name?.[0]}>
          <Input name="name" autoComplete="name" placeholder="Jane Wanjiku" required minLength={2} autoFocus />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email address" error={fieldErrors.email?.[0]}>
            <Input name="email" type="email" autoComplete="email" placeholder="you@business.co.ke" required />
          </Field>
          <Field label="Phone (optional)" error={fieldErrors.phone?.[0]}>
            <Input name="phone" type="tel" autoComplete="tel" placeholder="0712 345 678" />
          </Field>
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
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-xs text-slate-500">Your listing is reviewed by our team before it goes live.</p>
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
