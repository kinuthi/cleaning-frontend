"use client";

import { useEffect, useState } from "react";
import { ErrorBox, Field, Input, PrimaryButton } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { PRODUCT_KIND_LABEL } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/links";
import type { Category, PlatformSettings, ProductKind } from "@/lib/types";

const RATE_KEYS: (Category | ProductKind)[] = ["CLEANING", "LAUNDROMAT", "STEWARD", "REPAIR", "RENT_MACHINE", "SALE_MACHINE", "DETERGENT"];
const rateLabel = (k: Category | ProductKind) => CATEGORY_LABEL[k as Category] ?? PRODUCT_KIND_LABEL[k as ProductKind];

/** Commission rates and payment/cancellation policy (plan D3, D9). */
export function SettingsView() {
  const { token } = useAuth();
  const [s, setS] = useState<PlatformSettings | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ settings: PlatformSettings }>("/admin/settings", { token })
      .then(({ settings }) => setS(settings))
      .catch((e: Error) => setError(e.message));
  }, [token]);

  if (!s) return error ? <ErrorBox message={error} /> : <p className="text-slate-500">Loading…</p>;

  const num = (k: keyof Omit<PlatformSettings, "commission">, v: string) => setS({ ...s, [k]: Number(v) });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const { commission, paymentTimeoutMinutes, autoReleaseHours, freeCancelHours, lateCancelRefundPercent, depositReviewDays } = s;
      const r = await api<{ settings: PlatformSettings }>("/admin/settings", {
        method: "PATCH",
        token,
        body: { commission, paymentTimeoutMinutes, autoReleaseHours, freeCancelHours, lateCancelRefundPercent, depositReviewDays },
      });
      setS(r.settings);
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-medium text-navy-900">Commission</h2>
          <p className="text-sm text-slate-600">The share the platform keeps. New rates apply to new bookings and orders only.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {RATE_KEYS.map((k) => (
            <Field key={k} label={rateLabel(k)}>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={90}
                  step={0.5}
                  value={Math.round((s.commission[k] ?? 0) * 1000) / 10}
                  onChange={(e) => setS({ ...s, commission: { ...s.commission, [k]: Number(e.target.value) / 100 } })}
                />
                <span className="text-sm text-slate-500">%</span>
              </div>
            </Field>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-navy-900">Payments & cancellations</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Time to pay (minutes)" hint="Unpaid bookings and orders are released after this">
            <Input type="number" min={5} value={s.paymentTimeoutMinutes} onChange={(e) => num("paymentTimeoutMinutes", e.target.value)} />
          </Field>
          <Field label="Auto-release after (hours)" hint="Money goes to the vendor if the customer doesn't confirm or dispute">
            <Input type="number" min={1} value={s.autoReleaseHours} onChange={(e) => num("autoReleaseHours", e.target.value)} />
          </Field>
          <Field label="Free cancellation until (hours before)" hint="Full refund when cancelled earlier than this">
            <Input type="number" min={0} value={s.freeCancelHours} onChange={(e) => num("freeCancelHours", e.target.value)} />
          </Field>
          <Field label="Late cancellation refund (%)" hint="Share refunded when cancelling later">
            <Input type="number" min={0} max={100} value={s.lateCancelRefundPercent} onChange={(e) => num("lateCancelRefundPercent", e.target.value)} />
          </Field>
          <Field label="Deposit claim window (days)" hint="Customers can dispute a deposit deduction within this time">
            <Input type="number" min={1} value={s.depositReviewDays} onChange={(e) => num("depositReviewDays", e.target.value)} />
          </Field>
        </div>
      </section>

      <ErrorBox message={error} />
      {saved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Settings saved.</p>}
      <PrimaryButton disabled={busy}>{busy ? "Saving…" : "Save settings"}</PrimaryButton>
    </form>
  );
}
