"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CategoryBadge } from "@/components/BusinessCard";
import { RequireAuth } from "@/components/RequireAuth";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { OwnerBusiness } from "@/lib/types";

export default function OwnerDashboardPage() {
  return (
    <RequireAuth role={["VENDOR", "ADMIN"]}>
      <OwnerDashboard />
    </RequireAuth>
  );
}

function OwnerDashboard() {
  const { token, user } = useAuth();
  const [list, setList] = useState<OwnerBusiness[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ results: OwnerBusiness[] }>("/me/businesses", { token })
      .then(({ results }) => setList(results))
      .catch((e: Error) => setError(e.message));
  }, [token]);

  const remove = async (b: OwnerBusiness) => {
    if (!confirm(`Delete "${b.name}"? This cannot be undone.`)) return;
    await api(`/me/businesses/${b.id}`, { method: "DELETE", token });
    setList((l) => l?.filter((x) => x.id !== b.id) ?? null);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Hi {user?.name}</p>
          <h1 className="text-3xl font-medium text-navy-900">Your listings</h1>
        </div>
        <Link href="/owner/new" className="rounded-lg bg-sun-400 px-5 py-2.5 font-medium text-navy-950 hover:bg-sun-500">
          + Add a business
        </Link>
      </div>

      {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {list === null && !error && <p className="mt-6 text-slate-500">Loading…</p>}
      {list?.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-800">You haven&apos;t listed a business yet.</p>
          <Link href="/owner/new" className="mt-3 inline-block text-navy-700 underline">
            Add your first listing
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        {list?.map((b) => (
          <article key={b.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={b.status} />
                  <CategoryBadge category={b.category} />
                </div>
                <h2 className="mt-2 text-lg font-medium text-slate-900">{b.name}</h2>
                <p className="text-sm text-slate-600">{b.address}</p>
                {b.status === "REJECTED" && b.rejectionReason && (
                  <p className="mt-2 text-sm text-red-700">Reason: {b.rejectionReason}</p>
                )}
              </div>
              <div className="flex gap-2 text-sm">
                {b.status === "APPROVED" && (
                  <Link href={`/b/${b.slug}`} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                    View
                  </Link>
                )}
                <Link href={`/owner/${b.id}`} className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
                  Edit
                </Link>
                <button onClick={() => remove(b)} className="rounded-lg border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-50">
                  Delete
                </button>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  ["Page views", b.stats.views],
                  ["WhatsApp chats", b.stats.whatsapp],
                  ["Calls", b.stats.calls],
                  ["Directions", b.stats.directions],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="rounded-lg bg-navy-50 p-3">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="text-2xl font-medium text-navy-900">{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
