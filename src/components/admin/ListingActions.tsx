"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/notifications";
import type { OwnerBusiness } from "@/lib/types";

type Patch = Partial<Pick<OwnerBusiness, "status" | "featured" | "verified" | "rejectionReason">>;

/** Approve / reject / feature / verify buttons for one listing. */
export function ListingActions({
  business: b,
  onChange,
  compact = false,
}: {
  business: OwnerBusiness;
  onChange: (updated: OwnerBusiness) => void;
  compact?: boolean;
}) {
  const { token } = useAuth();
  const { toast } = useNotifications();
  const [busy, setBusy] = useState(false);

  const moderate = async (patch: Patch, message: string) => {
    setBusy(true);
    try {
      const { business } = await api<{ business: OwnerBusiness }>(`/admin/businesses/${b.id}`, {
        method: "PATCH",
        body: patch,
        token,
      });
      onChange(business);
      toast({ title: message, message: b.name, tone: "success" });
    } catch (e) {
      toast({ title: "Action failed", message: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const reject = () => {
    const reason = prompt(`Reason for rejecting "${b.name}" (the owner will see this):`, "");
    if (reason !== null) moderate({ status: "REJECTED", rejectionReason: reason }, "Listing rejected");
  };

  const btn = "rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50";
  return (
    <div className="flex flex-wrap gap-1.5">
      {b.status !== "APPROVED" && (
        <button disabled={busy} onClick={() => moderate({ status: "APPROVED" }, "Listing approved")} className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`}>
          Approve
        </button>
      )}
      {b.status !== "REJECTED" && (
        <button disabled={busy} onClick={reject} className={`${btn} border border-red-200 text-red-700 hover:bg-red-50`}>
          Reject
        </button>
      )}
      {!compact && (
        <>
          <button
            disabled={busy}
            onClick={() => moderate({ featured: !b.featured }, b.featured ? "Removed from featured" : "Listing featured")}
            className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}
          >
            {b.featured ? "Unfeature" : "Feature"}
          </button>
          <button
            disabled={busy}
            onClick={() => moderate({ verified: !b.verified }, b.verified ? "Verification removed" : "Listing verified")}
            className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}
          >
            {b.verified ? "Unverify" : "Verify"}
          </button>
        </>
      )}
    </div>
  );
}
