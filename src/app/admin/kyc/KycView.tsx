"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Chips } from "@/components/admin/adminUi";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, KYC_DOC_LABEL, KYC_STATUS_META, VENDOR_TYPE_LABEL } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/links";
import type { Category, Kyc, KycStatus, VendorType } from "@/lib/types";

interface Row {
  id: string;
  name: string;
  email: string;
  phone?: string;
  vendorType?: VendorType;
  createdAt: string;
  kyc: Kyc;
}
interface Detail {
  vendor: Omit<Row, "kyc">;
  kyc: Kyc;
  listings: { id: string; name: string; slug: string; status: string; category: Category }[];
}

/** Vendor verification queue (plan 1.2). */
export function KycView() {
  const { token } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") ?? "SUBMITTED";
  const open = params.get("id");
  const [rows, setRows] = useState<{ status: string; list: Row[] } | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ results: Row[] }>(`/admin/kyc${status ? `?status=${status}` : ""}`, { token })
      .then(({ results }) => setRows({ status, list: results }))
      .catch((e: Error) => setError(e.message));
  }, [status, token]);
  useEffect(load, [load]);

  useEffect(() => {
    if (!open) return;
    api<Detail>(`/admin/kyc/${open}`, { token })
      .then(setDetail)
      .catch((e: Error) => setError(e.message));
  }, [open, token]);

  const nav = (s: string, id?: string) => {
    const q = new URLSearchParams();
    if (s) q.set("status", s);
    if (id) q.set("id", id);
    router.replace(`${pathname}?${q}`);
  };

  const decide = async (decision: "APPROVED" | "REJECTED" | "SUSPENDED") => {
    if (!detail) return;
    let reason: string | undefined;
    if (decision !== "APPROVED") {
      const r = prompt(decision === "REJECTED" ? "What should the vendor fix? (they'll see this)" : "Reason for suspending (the vendor sees this):");
      if (!r?.trim()) return;
      reason = r.trim();
    } else if (!confirm(`Approve ${detail.vendor.name}? Their listings get the verified badge and can take paid bookings.`)) return;
    setBusy(true);
    try {
      const r = await api<{ kyc: Kyc }>(`/admin/kyc/${detail.vendor.id}`, { method: "PATCH", token, body: { status: decision, reason } });
      setDetail({ ...detail, kyc: r.kyc });
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const loading = !rows || rows.status !== status;
  const shown = open && detail?.vendor.id === open ? detail : null;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_460px]">
      <div className="space-y-4">
        <Chips
          value={status}
          onChange={(s) => nav(s)}
          options={[
            ["SUBMITTED", "Waiting for review"],
            ["NOT_SUBMITTED", "Not submitted"],
            ["REJECTED", "Needs changes"],
            ["APPROVED", "Verified"],
            ["SUSPENDED", "Suspended"],
            ["", "All"],
          ]}
        />
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : rows.list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No vendors here.</p>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {rows.list.map((r) => {
              const m = KYC_STATUS_META[r.kyc.status as KycStatus];
              return (
                <li key={r.id}>
                  <button onClick={() => nav(status, r.id)} className={`flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50 ${open === r.id ? "bg-navy-50" : ""}`}>
                    <span>
                      <span className="block font-medium text-slate-900">{r.name}</span>
                      <span className="block text-xs text-slate-500">
                        {r.vendorType ? VENDOR_TYPE_LABEL[r.vendorType] : "Vendor"} · {r.email}
                        {r.kyc.submittedAt ? ` · submitted ${fmtDate(r.kyc.submittedAt)}` : ` · joined ${fmtDate(r.createdAt)}`}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      {r.kyc.missing.length > 0 && <span className="text-xs text-slate-500">{r.kyc.missing.length} doc(s) missing</span>}
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${m.tone}`}>{m.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <aside className="self-start rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:sticky xl:top-20">
        {!shown ? (
          <p className="text-sm text-slate-500">Choose a vendor to review their details and documents.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium text-navy-900">{shown.vendor.name}</h2>
                <p className="text-slate-500">
                  {shown.vendor.vendorType ? VENDOR_TYPE_LABEL[shown.vendor.vendorType] : "Vendor"} · {shown.vendor.email} · {shown.vendor.phone}
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${KYC_STATUS_META[shown.kyc.status].tone}`}>{KYC_STATUS_META[shown.kyc.status].label}</span>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {(
                [
                  ["Legal name", shown.kyc.legalName],
                  ["Contact person", shown.kyc.contactPerson],
                  ["ID number", shown.kyc.idNumber],
                  ["Registration no.", shown.kyc.registrationNumber],
                  ["Payout M-Pesa", shown.kyc.payoutPhone],
                  ["Areas", shown.kyc.coverageAreas.join(", ")],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium break-words text-slate-900">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="mb-1 font-medium text-slate-800">Documents</h3>
              {shown.kyc.documents.length === 0 && <p className="text-slate-500">None uploaded.</p>}
              <ul className="space-y-1">
                {shown.kyc.documents.map((d) => (
                  <li key={d.id}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-navy-700 underline">
                      {KYC_DOC_LABEL[d.kind]}
                    </a>{" "}
                    <span className="text-xs text-slate-500">{d.fileName}</span>
                  </li>
                ))}
              </ul>
              {shown.kyc.missing.length > 0 && <p className="mt-1 text-xs text-red-700">Missing: {shown.kyc.missing.map((m) => KYC_DOC_LABEL[m]).join(", ")}</p>}
              <p className="mt-1 text-xs text-slate-500">Links expire after a short time; reopen the vendor to refresh them.</p>
            </div>
            {shown.listings.length > 0 && (
              <div>
                <h3 className="mb-1 font-medium text-slate-800">Listings</h3>
                <ul className="space-y-1">
                  {shown.listings.map((l) => (
                    <li key={l.id}>
                      <Link href={`/b/${l.slug}`} target="_blank" className="text-navy-700 hover:underline">
                        {l.name}
                      </Link>{" "}
                      <span className="text-xs text-slate-500">
                        {CATEGORY_LABEL[l.category]} · {l.status.toLowerCase()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {shown.kyc.rejectionReason && <p className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Last note: {shown.kyc.rejectionReason}</p>}
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {(shown.kyc.status === "SUBMITTED" || shown.kyc.status === "SUSPENDED") && (
                <button disabled={busy} onClick={() => decide("APPROVED")} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
                  Approve
                </button>
              )}
              {shown.kyc.status === "SUBMITTED" && (
                <button disabled={busy} onClick={() => decide("REJECTED")} className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-700 hover:bg-red-50 disabled:opacity-60">
                  Ask for changes
                </button>
              )}
              {shown.kyc.status === "APPROVED" && (
                <button disabled={busy} onClick={() => decide("SUSPENDED")} className="rounded-lg border border-red-200 px-4 py-2 font-medium text-red-700 hover:bg-red-50 disabled:opacity-60">
                  Suspend
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
