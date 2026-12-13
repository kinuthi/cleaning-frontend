"use client";

import { BusinessForm } from "@/components/BusinessForm";
import { RequireAuth } from "@/components/RequireAuth";

export default function NewListingPage() {
  return (
    <RequireAuth role={["VENDOR", "ADMIN"]}>
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-medium text-navy-900">Add your business</h1>
        <p className="mt-1 text-slate-600">Customers nearby will be able to call or WhatsApp you directly.</p>
        <div className="mt-6">
          <BusinessForm />
        </div>
      </div>
    </RequireAuth>
  );
}
