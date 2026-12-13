import { cacheLife } from "next/cache";
import { API_URL } from "./config";
import type { Business, Product } from "./types";

/** Cached server-side fetch of a single approved listing (null if not found). */
export async function getBusiness(slug: string): Promise<Business | null> {
  "use cache";
  cacheLife("minutes");
  const res = await fetch(`${API_URL}/businesses/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load business (${res.status})`);
  return (await res.json()).business;
}

/** Cached list of approved listings near a point (closest first), excluding one id. */
export async function getNearbyBusinesses(
  lat: number,
  lng: number,
  excludeId: string,
  limit = 3,
): Promise<Business[]> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${API_URL}/businesses?lat=${lat}&lng=${lng}&radius=20&limit=${limit + 1}`);
    if (!res.ok) return [];
    const { results } = (await res.json()) as { results: Business[] };
    return results.filter((b) => b.id !== excludeId).slice(0, limit);
  } catch {
    return [];
  }
}

/** Cached list of the newest/featured listings for the home page. */
export async function getLatestBusinesses(limit = 6): Promise<Business[]> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${API_URL}/businesses?limit=${limit}`);
    if (!res.ok) return [];
    return (await res.json()).results;
  } catch {
    return []; // API offline during build/prerender
  }
}

/** Cached server-side fetch of a single approved product (null if not found). */
export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  const res = await fetch(`${API_URL}/products/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load product (${res.status})`);
  return (await res.json()).product;
}

/** Cached newest products for the home page. */
export async function getLatestProducts(limit = 4): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${API_URL}/products?limit=${limit}`);
    if (!res.ok) return [];
    return (await res.json()).results;
  } catch {
    return [];
  }
}

/** Every approved listing and product, for the sitemap. Empty if the API can't be reached. */
export async function getSitemapEntries(): Promise<{ businesses: Business[]; products: Product[] }> {
  "use cache";
  cacheLife("hours");
  const load = async <T,>(path: string): Promise<T[]> => {
    try {
      const res = await fetch(`${API_URL}${path}`);
      if (!res.ok) return [];
      return (await res.json()).results ?? [];
    } catch {
      return [];
    }
  };
  const [businesses, products] = await Promise.all([
    load<Business>("/businesses?limit=100"),
    load<Product>("/products?limit=100"),
  ]);
  return { businesses, products };
}
