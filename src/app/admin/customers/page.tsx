"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { prettyPhone } from "@/lib/links";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const { token } = useAuth();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [data, setData] = useState<{ query: string; customers: Customer[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ results: Customer[] }>(`/admin/customers${query ? `?q=${encodeURIComponent(query)}` : ""}`, { token })
      .then(({ results }) => setData({ query, customers: results }))
      .catch((e: Error) => setError(e.message));
  }, [query, token]);

  const customers = data?.customers ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {data ? `${customers.length} customer${customers.length === 1 ? "" : "s"}` : "Loading…"}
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
            placeholder="Search name, email, phone or area…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-500 sm:w-72"
          />
        </form>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Area</th>
              <th className="px-5 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data && customers.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                  {data.query ? "No customers match your search." : "No customers yet."}
                </td>
              </tr>
            )}
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-100 text-xs font-bold text-orange-800">
                      {c.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-900">{c.name}</span>
                      <a href={`mailto:${c.email}`} className="block truncate text-xs text-navy-700 hover:underline">
                        {c.email}
                      </a>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-700">{c.phone ? prettyPhone(c.phone) : "—"}</td>
                <td className="px-5 py-3 text-slate-700">{c.city ?? "—"}</td>
                <td className="px-5 py-3 text-slate-600">{new Date(c.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
