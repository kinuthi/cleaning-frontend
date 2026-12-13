import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VendorShell } from "@/components/dashboard/VendorShell";

export const metadata: Metadata = { title: "Vendor dashboard", robots: { index: false } };

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <VendorShell>{children}</VendorShell>;
}
