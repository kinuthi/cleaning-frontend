"use client";

import { useEffect, useState } from "react";
import { useVendorSummary } from "@/components/dashboard/VendorShell";
import { ErrorBox, Field, Input, PrimaryButton } from "@/components/ui";
import { api, uploadFile } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, KYC_DOC_LABEL, KYC_STATUS_META } from "@/lib/catalog";
import type { Kyc, KycDocumentKind } from "@/lib/types";

type Doc = Kyc["documents"][number];

/** Vendor verification (plan 1.2): business details, M-Pesa payout number and documents. */
export default function VerificationPage() {
  const { token } = useAuth();
  const { refresh } = useVendorSummary();
  const [kyc, setKyc] = useState<Kyc | null>(null);
  const [kinds, setKinds] = useState<KycDocumentKind[]>([]);
  const [form, setForm] = useState({ legalName: "", contactPerson: "", idNumber: "", registrationNumber: "", coverageAreas: "", payoutPhone: "" });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState("");

  const apply = (k: Kyc) => {
    setKyc(k);
    setDocs(k.documents);
    setForm({
      legalName: k.legalName ?? "",
      contactPerson: k.contactPerson ?? "",
      idNumber: k.idNumber ?? "",
      registrationNumber: k.registrationNumber ?? "",
      coverageAreas: k.coverageAreas.join(", "),
      payoutPhone: k.payoutPhone ?? "",
    });
  };

  useEffect(() => {
    api<{ kyc: Kyc; kinds: KycDocumentKind[] }>("/me/kyc", { token })
      .then((r) => {
        apply(r.kyc);
        setKinds(r.kinds);
      })
      .catch((e: Error) => setError(e.message));
  }, [token]);

  if (!kyc) return error ? <ErrorBox message={error} /> : <p className="text-slate-500">Loading…</p>;

  const locked = kyc.status === "SUBMITTED" || kyc.status === "SUSPENDED";
  const missing = kyc.required.filter((r) => !docs.some((d) => d.kind === r));
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (andSubmit = false) => {
    setBusy(andSubmit ? "submit" : "save");
    setError("");
    setSaved("");
    try {
      const body = {
        ...form,
        legalName: form.legalName || undefined,
        coverageAreas: form.coverageAreas.split(",").map((s) => s.trim()).filter(Boolean),
        documents: docs.map((d) => ({ kind: d.kind, fileKey: d.fileKey!, fileName: d.fileName, mime: d.mime })),
      };
      let r = await api<{ kyc: Kyc }>("/me/kyc", { method: "PUT", token, body });
      if (andSubmit) r = await api<{ kyc: Kyc }>("/me/kyc/submit", { method: "POST", token });
      apply(r.kyc);
      setSaved(andSubmit ? "Sent for review. We'll notify you when it's done." : "Saved.");
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  const upload = async (kind: KycDocumentKind, file: File | undefined) => {
    if (!file) return;
    setBusy(kind);
    setError("");
    try {
      const up = await uploadFile(file, "private", token);
      setDocs((d) => [...d.filter((x) => !(x.kind === kind && kind !== "OTHER")), { id: up.key, kind, fileKey: up.key, fileName: file.name, mime: up.mime, url: up.url }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  const meta = KYC_STATUS_META[kyc.status as keyof typeof KYC_STATUS_META];
  const listKinds = [...kyc.required, ...kinds.filter((k) => !kyc.required.includes(k))];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-medium text-navy-900">Get verified</h2>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            Verified vendors get a badge and can take paid bookings and orders. We check your documents, usually within one working day.
          </p>
          {kyc.status === "REJECTED" && kyc.rejectionReason && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">What to fix: {kyc.rejectionReason}</p>}
          {kyc.status === "SUBMITTED" && <p className="mt-2 text-sm text-slate-600">Submitted {fmtDate(kyc.submittedAt)}. You can edit again once the review is done.</p>}
          {kyc.status === "APPROVED" && <p className="mt-2 text-sm text-emerald-700">Approved {fmtDate(kyc.reviewedAt)}. Changing details or documents sends them for review again.</p>}
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${meta.tone}`}>{meta.label}</span>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-medium text-navy-900">Business details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Registered / legal name">
            <Input value={form.legalName} onChange={(e) => set("legalName", e.target.value)} disabled={locked} />
          </Field>
          <Field label="Contact person">
            <Input value={form.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} disabled={locked} />
          </Field>
          <Field label="National ID number">
            <Input value={form.idNumber} onChange={(e) => set("idNumber", e.target.value)} disabled={locked} />
          </Field>
          <Field label="Business registration number (if any)">
            <Input value={form.registrationNumber} onChange={(e) => set("registrationNumber", e.target.value)} disabled={locked} />
          </Field>
          <Field label="Areas you serve" hint="Separate with commas">
            <Input value={form.coverageAreas} onChange={(e) => set("coverageAreas", e.target.value)} disabled={locked} placeholder="Westlands, Kilimani, Lavington" />
          </Field>
          <Field label="M-Pesa number for payouts" hint="Your earnings are sent here">
            <Input type="tel" value={form.payoutPhone} onChange={(e) => set("payoutPhone", e.target.value)} disabled={locked} placeholder="0712 345 678" />
          </Field>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-medium text-navy-900">Documents</h3>
        <p className="text-sm text-slate-600">PDF, JPG or PNG up to 5 MB. Only our verification team can see them.</p>
        <ul className="divide-y divide-slate-100">
          {listKinds.map((kind) => {
            const have = docs.filter((d) => d.kind === kind);
            const required = kyc.required.includes(kind);
            if (!required && have.length === 0 && kind !== "OTHER") return null;
            return (
              <li key={kind} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="block text-sm font-medium text-slate-900">
                    {KYC_DOC_LABEL[kind]} {required && <span className="text-xs font-normal text-red-600">required</span>}
                  </span>
                  {have.map((d) => (
                    <span key={d.id} className="flex items-center gap-2 text-xs text-slate-600">
                      {d.url ? (
                        <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-navy-700 underline">
                          {d.fileName ?? "View file"}
                        </a>
                      ) : (
                        (d.fileName ?? "Uploaded")
                      )}
                      {!locked && (
                        <button type="button" onClick={() => setDocs((x) => x.filter((y) => y.id !== d.id))} className="text-red-700">
                          remove
                        </button>
                      )}
                    </span>
                  ))}
                </span>
                {!locked && (
                  <label className="cursor-pointer rounded-lg border border-navy-200 px-3 py-1.5 text-sm font-medium text-navy-800 hover:bg-navy-50">
                    <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(kind, e.target.files?.[0])} />
                    {busy === kind ? "Uploading…" : have.length ? "Replace" : "Upload"}
                  </label>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <ErrorBox message={error} />
      {saved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{saved}</p>}
      {!locked && (
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton type="button" onClick={() => save(true)} disabled={!!busy || missing.length > 0 || !form.legalName || !form.payoutPhone}>
            {busy === "submit" ? "Sending…" : "Submit for verification"}
          </PrimaryButton>
          <button type="button" onClick={() => save(false)} disabled={!!busy} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            {busy === "save" ? "Saving…" : "Save draft"}
          </button>
          {missing.length > 0 && <p className="text-xs text-slate-500">Still needed: {missing.map((m) => KYC_DOC_LABEL[m]).join(", ")}</p>}
        </div>
      )}
    </div>
  );
}
