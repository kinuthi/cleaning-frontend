"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { prettyPhone } from "@/lib/links";
import type { VendorType } from "@/lib/types";

const VENDOR_TYPE_LABEL: Record<VendorType, string> = {
  CLEANING_COMPANY: "Cleaning company",
  LAUNDROMAT: "Laundromat",
  STEWARD: "Cleaning steward",
  MACHINE_OWNER: "Machine owner",
  DETERGENT_SUPPLIER: "Detergent supplier",
  REPAIR_TECHNICIAN: "Repair technician",
};

interface Owner {
  id: string;
  name: string;
  email: string;
  phone?: string;
  vendorType?: VendorType;
  createdAt: string;
  listings: { total: number; approved: number; pending: number };
}

export default function AdminOwnersPage() {
  const { token } = useAuth();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [data, setData] = useState<{ query: string; owners: Owner[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ results: Owner[] }>(`/admin/owners${query ? `?q=${encodeURIComponent(query)}` : ""}`, { token })
      .then(({ results }) => setData({ query, owners: results }))
      .catch((e: Error) => setError(e.message));
  }, [query, token]);

  const owners = data?.owners ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {data ? `${owners.length} vendor${owners.length === 1 ? "" : "s"}` : "Loading…"}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(q.trim());
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email or phone…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-500 sm:w-72"
          />
        </form>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-medium">Vendor</th>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Listings</th>
              <th className="px-5 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data && owners.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                  No vendors yet.
                </td>
              </tr>
            )}
            {owners.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy-100 text-xs font-bold text-navy-800">
                      {o.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-900">{o.name}</span>
                      <a href={`mailto:${o.email}`} className="block truncate text-xs text-navy-700 hover:underline">
                        {o.email}
                      </a>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-700">{o.vendorType ? VENDOR_TYPE_LABEL[o.vendorType] : "—"}</td>
                <td className="px-5 py-3 text-slate-700">{o.phone ? prettyPhone(o.phone) : "—"}</td>
                <td className="px-5 py-3">
                  <span className="font-medium text-slate-900">{o.listings.total}</span>
                  <span className="ml-2 text-xs text-slate-500">
                    {o.listings.approved} live · {o.listings.pending} pending
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-600">{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
