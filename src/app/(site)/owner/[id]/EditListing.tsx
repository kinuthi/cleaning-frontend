"use client";

import { useEffect, useState } from "react";
import { BusinessForm } from "@/components/BusinessForm";
import { RequireAuth } from "@/components/RequireAuth";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { OwnerBusiness } from "@/lib/types";

export function EditListing({ id }: { id: string }) {
  return (
    <RequireAuth role={["VENDOR", "ADMIN"]}>
      <EditListingInner id={id} />
    </RequireAuth>
  );
}

function EditListingInner({ id }: { id: string }) {
  const { token } = useAuth();
  const [business, setBusiness] = useState<OwnerBusiness | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ business: OwnerBusiness }>(`/me/businesses/${id}`, { token })
      .then(({ business }) => setBusiness(business))
      .catch((e: Error) => setError(e.message));
  }, [id, token]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium text-navy-900">Edit listing</h1>
      <p className="mt-1 text-slate-600">Changes are re-checked by our team before going live.</p>
      <div className="mt-6">
        {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {!business && !error && <p className="text-slate-500">Loading…</p>}
        {business && <BusinessForm business={business} />}
      </div>
    </div>
  );
}
