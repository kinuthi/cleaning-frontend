"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import { ErrorBox, Field, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useNotifications();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-navy-900">Welcome back</h1>
      <p className="mt-2 text-slate-600">Log in to manage your listings and see your customer contacts.</p>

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
            router.push(user.role === "ADMIN" ? "/admin" : "/owner");
          } catch (err) {
            setError((err as Error).message);
            setBusy(false);
          }
        }}
      >
        <Field label="Email address">
          <Input name="email" type="email" autoComplete="email" placeholder="you@business.co.ke" required autoFocus />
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
        <Link href="/register" className="font-medium text-navy-700 hover:underline">
          List your business for free
        </Link>
      </p>
    </>
  );
}

function Spinner() {
  return <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />;
}
