import type { Metadata } from "next";
import { Suspense } from "react";
import { PRODUCT_KIND_PLURAL } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import type { ProductKind } from "@/lib/types";
import { ShopView } from "./ShopView";

const KIND_SEO: Record<ProductKind, { title: string; description: string }> = {
  RENT_MACHINE: {
    title: "Cleaning machines for hire – scrubbers, carpet extractors & pressure washers",
    description:
      "Rent floor scrubbers, carpet extractors, pressure washers and industrial vacuums by the day, week or month near you in Kenya. Delivery available, pay by M-Pesa or card.",
  },
  SALE_MACHINE: {
    title: "Cleaning & laundry machines for sale – new and used",
    description:
      "Buy new and used cleaning and laundry machines in Kenya: floor scrubbers, vacuums, pressure washers, washing machines and dryers, with warranty and delivery options.",
  },
  DETERGENT: {
    title: "Detergents & cleaning supplies – buy online with delivery",
    description:
      "Order floor cleaners, degreasers, disinfectants, laundry detergents and other cleaning supplies from vendors near you in Kenya, delivered to your door.",
  },
};

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const raw = (await searchParams).kind;
  const kind = typeof raw === "string" && raw in PRODUCT_KIND_PLURAL ? (raw as ProductKind) : null;
  if (!kind) {
    return pageMetadata({
      title: "Rent or buy cleaning machines & supplies",
      description:
        "Hire or buy cleaning machines and order detergents and cleaning supplies from vendors near you in Kenya. Compare prices, get delivery and pay by M-Pesa or card.",
      path: "/shop",
    });
  }
  return pageMetadata({ ...KIND_SEO[kind], path: `/shop?kind=${kind}` });
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading…</div>}>
      <ShopView />
    </Suspense>
  );
}
