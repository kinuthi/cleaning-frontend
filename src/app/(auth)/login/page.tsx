import type { Metadata } from "next";
import { Suspense } from "react";
import { NO_INDEX } from "@/lib/seo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in", alternates: { canonical: "/login" }, robots: NO_INDEX };

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
