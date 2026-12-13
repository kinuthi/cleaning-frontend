"use client";

import Link from "next/link";
import { useState } from "react";
import { LocationField } from "@/components/LocationField";
import { RequireAuth } from "@/components/RequireAuth";
import { ErrorBox, Field, Input } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { MARKETPLACE } from "@/lib/catalog";
import { prettyPhone } from "@/lib/links";
import { useNotifications } from "@/lib/notifications";
import type { User, UserLocation } from "@/lib/types";

/** PRD §5 customer dashboard. */
const SHORTCUTS = MARKETPLACE;

export default function AccountPage() {
  return (
    <RequireAuth role="CUSTOMER">
      <Account />
    </RequireAuth>
  );
}

function Account() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-medium text-navy-900">Hi, {user.name.split(" ")[0]}</h1>
      <p className="mt-1 text-slate-600">Find and book cleaning services near {user.location?.city ?? "you"}.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-medium tracking-wide text-slate-500 uppercase">Explore</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {SHORTCUTS.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-200 hover:shadow"
                >
                  <span className="block font-semibold text-navy-900">{s.title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{s.text}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-medium text-navy-900">Your bookings</h2>
              <p className="mt-1 text-sm text-slate-600">Pay, track, message the cleaner, confirm the job and leave a review.</p>
            </div>
            <Link href="/account/bookings" className="rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800">
              View my bookings
            </Link>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-medium text-navy-900">Your orders</h2>
              <p className="mt-1 text-sm text-slate-600">Track machine rentals, purchases and supplies from order to delivery.</p>
            </div>
            <Link href="/account/orders" className="rounded-lg bg-navy-700 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800">
              View my orders
            </Link>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-navy-900">Your details</h2>
            {!editing && (
              <button onClick={() => setEditing(true)} className="text-sm font-medium text-navy-700 hover:underline">
                Edit
              </button>
            )}
          </div>
          {editing ? (
            <ProfileForm user={user} onDone={() => setEditing(false)} />
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Name" value={user.name} />
              <Row label="Email" value={user.email} />
              <Row label="Phone" value={user.phone ? prettyPhone(user.phone) : "Not set"} />
              <Row label="Location" value={user.location ? user.location.address || user.location.city : "Not set"} />
            </dl>
          )}
          <Link href="/account/notifications" className="mt-5 block text-sm font-medium text-navy-700 hover:underline">
            View notifications →
          </Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium break-words text-slate-900">{value}</dd>
    </div>
  );
}

function ProfileForm({ user, onDone }: { user: User; onDone: () => void }) {
  const { token, setUser } = useAuth();
  const { toast } = useNotifications();
  const [location, setLocation] = useState<UserLocation>(user.location ?? { city: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        setFieldErrors({});
        try {
          const res = await api<{ user: User }>("/auth/me", {
            method: "PATCH",
            token,
            body: { name: String(form.get("name")), phone: String(form.get("phone")), location },
          });
          setUser(res.user);
          toast({ title: "Details saved", tone: "success" });
          onDone();
        } catch (err) {
          setError((err as Error).message);
          if (err instanceof ApiError && err.details) setFieldErrors(err.details);
          setBusy(false);
        }
      }}
    >
      <Field label="Name" error={fieldErrors.name?.[0]}>
        <Input name="name" defaultValue={user.name} required minLength={2} autoComplete="name" />
      </Field>
      <Field label="Phone" error={fieldErrors.phone?.[0]}>
        <Input name="phone" type="tel" defaultValue={user.phone ?? ""} required minLength={9} autoComplete="tel" />
      </Field>
      <div>
        <span className="mb-1 block text-sm font-medium text-slate-800">Location</span>
        <LocationField value={location} onChange={setLocation} error={fieldErrors.location?.[0]} />
      </div>
      <ErrorBox message={error} />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-lg bg-navy-700 py-2.5 text-sm font-medium text-white hover:bg-navy-800 disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onDone} className="rounded-lg border border-slate-300 px-4 text-sm text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>
  );
}
