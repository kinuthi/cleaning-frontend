"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import { ErrorBox, Field, Input } from "@/components/ui";
import { homeFor, useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/links";
import { useNotifications } from "@/lib/notifications";

export function LoginForm() {
  const { login } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  // Only same-site paths, so a crafted link can't send people elsewhere after login.
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900">Welcome back</h1>
      <p className="mt-2 text-slate-600">Log in to your account.</p>

      <form
        className="mt-8 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBusy(true);
          setError("");
          try {
            const user = await login(String(form.get("email")), String(form.get("password")));
            toast({ title: `Welcome back, ${user.name.split(" ")[0]}!`, tone: "success" });
            router.push(next && user.role !== "ADMIN" ? next : homeFor(user.role));
          } catch (err) {
            setError((err as Error).message);
            setBusy(false);
          }
        }}
      >
        <Field label="Email address">
          <Input name="email" type="email" autoComplete="email" placeholder="you@example.co.ke" required autoFocus />
        </Field>
        <Field label="Password">
          <PasswordInput name="password" autoComplete="current-password" placeholder="Your password" required />
        </Field>
        <ErrorBox message={error} />
        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-700 py-3 font-medium text-white shadow-sm transition hover:bg-navy-800 disabled:opacity-60"
        >
          {busy && <Spinner />}
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        New here?{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-medium text-navy-700 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}

function Spinner() {
  return <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />;
}
