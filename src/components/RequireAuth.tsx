"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";

/** Client-side gate for dashboard pages. The API enforces the real permissions. */
export function RequireAuth({ role, children }: { role?: User["role"] | User["role"][]; children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const roles = role === undefined ? undefined : Array.isArray(role) ? role : [role];
  const allowed = !!user && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <div className="p-10 text-center text-slate-500">Loading…</div>;
  if (!allowed) return <div className="p-10 text-center text-slate-600">You don&apos;t have access to this page.</div>;
  return <>{children}</>;
}
