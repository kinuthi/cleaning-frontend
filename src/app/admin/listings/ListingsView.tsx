"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ListingActions } from "@/components/admin/ListingActions";
import { CategoryBadge } from "@/components/BusinessCard";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { prettyPhone } from "@/lib/links";
import type { ListingStatus, OwnerBusiness } from "@/lib/types";

const TABS: { value: ListingStatus | ""; label: string }[] = [
  { value: "PENDING", label: "Pending review" },
  { value: "APPROVED", label: "Live" },
  { value: "REJECTED", label: "Rejected" },
  { value: "", label: "All" },
];

export function ListingsView() {
  const { token } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = (params.get("status") ?? "PENDING") as ListingStatus | "";
  const q = params.get("q") ?? "";
  const key = `${status}|${q}`;

  const [data, setData] = useState<{ key: string; list: OwnerBusiness[]; error: string } | null>(null);
  const [search, setSearch] = useState(q);

  useEffect(() => {
    let cancelled = false;
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    api<{ results: OwnerBusiness[] }>(`/admin/businesses?${p}`, { token })
      .then(({ results }) => !cancelled && setData({ key, list: results, error: "" }))
      .catch((e: Error) => !cancelled && setData({ key, list: [], error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [key, status, q, token]);

  const setParam = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([k, v]) => next.set(k, v));
    if (!next.get("q")) next.delete("q");
    router.replace(`${pathname}?${next}`, { scroll: false });
  };

  const onChange = (updated: OwnerBusiness) =>
    setData((d) =>
      d && {
        ...d,
        list:
          !status || updated.status === status
            ? d.list.map((x) => (x.id === updated.id ? { ...x, ...updated } : x))
            : d.list.filter((x) => x.id !== updated.id),
      },
    );

  const loading = data?.key !== key;
  const list = data?.list ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
          {TABS.map((t) => (
            <button
              key={t.label}
              onClick={() => setParam({ status: t.value })}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                status === t.value ? "bg-navy-800 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParam({ q: search.trim() });
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business name…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-500 sm:w-72"
          />
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-medium tracking-wide text-slate-500 uppercase md:grid">
          <span>Business</span>
          <span>Owner / contact</span>
          <span>Engagement</span>
          <span className="text-right">Actions</span>
        </div>

        {data?.error && <p className="p-5 text-sm text-red-700">{data.error}</p>}
        {loading && list.length === 0 && <p className="p-5 text-sm text-slate-500">Loading…</p>}
        {!loading && !data?.error && list.length === 0 && (
          <p className="p-10 text-center text-sm text-slate-500">No listings here.</p>
        )}

        <ul className={`divide-y divide-slate-100 ${loading ? "opacity-60" : ""}`}>
          {list.map((b) => (
            <li key={b.id} className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={b.status} />
                  <CategoryBadge category={b.category} />
                  {b.featured && <span className="rounded-full bg-navy-900 px-2 py-0.5 text-[11px] font-medium text-sun-400">Featured</span>}
                  {b.verified && <span className="rounded-full bg-navy-100 px-2 py-0.5 text-[11px] font-medium text-navy-700">Verified</span>}
                </div>
                <p className="mt-1.5 truncate font-medium text-slate-900">
                  {b.status === "APPROVED" ? (
                    <Link href={`/b/${b.slug}`} target="_blank" className="hover:text-navy-700 hover:underline">
                      {b.name}
                    </Link>
                  ) : (
                    b.name
                  )}
                </p>
                <p className="truncate text-sm text-slate-500">{b.address}</p>
                {b.status === "REJECTED" && b.rejectionReason && (
                  <p className="mt-1 text-xs text-red-600">Reason: {b.rejectionReason}</p>
                )}
              </div>
              <div className="min-w-0 text-sm">
                <p className="truncate text-slate-800">{b.owner?.name ?? "—"}</p>
                <p className="truncate text-xs text-slate-500">{b.owner?.email}</p>
                <p className="mt-0.5 text-xs text-slate-500">{prettyPhone(b.phone)}</p>
              </div>
              <div className="text-xs text-slate-600">
                <p>{b.stats.views} views</p>
                <p>
                  {b.stats.whatsapp} WhatsApp · {b.stats.calls} calls
                </p>
              </div>
              <div className="md:justify-self-end">
                <ListingActions business={b} onChange={onChange} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
