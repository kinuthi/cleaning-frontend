import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = pageMetadata({
  title: "Sign up – book cleaners or list your cleaning business free",
  description:
    "Create a free account to book cleaners, laundromats and machine repairs near you, or list your cleaning company, laundromat or cleaning products and reach customers across Kenya.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
