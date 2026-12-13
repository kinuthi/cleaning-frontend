import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { getSitemapEntries } from "@/lib/server";
import type { Category, ProductKind } from "@/lib/types";

const CATEGORIES: Category[] = ["CLEANING", "LAUNDROMAT", "STEWARD", "REPAIR"];
const KINDS: ProductKind[] = ["RENT_MACHINE", "SALE_MACHINE", "DETERGENT"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { businesses, products } = await getSitemapEntries();
  const url = (path: string) => `${SITE_URL}${path}`;

  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/search"), changeFrequency: "daily", priority: 0.9 },
    ...CATEGORIES.map((c) => ({ url: url(`/search?category=${c}`), changeFrequency: "daily" as const, priority: 0.9 })),
    { url: url("/shop"), changeFrequency: "daily", priority: 0.8 },
    ...KINDS.map((k) => ({ url: url(`/shop?kind=${k}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...businesses.map((b) => ({
      url: url(`/b/${b.slug}`),
      changeFrequency: "weekly" as const,
      priority: b.featured ? 0.8 : 0.7,
      ...(b.photos.length ? { images: b.photos.slice(0, 3) } : {}),
    })),
    ...products.map((p) => ({
      url: url(`/p/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
      ...(p.photos.length ? { images: p.photos.slice(0, 3) } : {}),
    })),
    { url: url("/register?as=vendor"), changeFrequency: "monthly", priority: 0.5 },
  ];
}
