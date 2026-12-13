"use client";

import { BusinessForm } from "@/components/BusinessForm";

export default function NewListingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
        <p className="text-slate-600">Customers nearby will be able to find you and get in touch. Our team reviews new listings before they go live.</p>
        <div className="mt-6">
          <BusinessForm />
        </div>
    </div>
  );
}
