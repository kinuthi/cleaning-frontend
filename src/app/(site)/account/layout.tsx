import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "My account", robots: NO_INDEX };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return children;
}
