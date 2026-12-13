import { SITE_NAME } from "./config";
import type { Business, Category } from "./types";

export const CATEGORY_LABEL: Record<Category, string> = {
  CLEANING: "Cleaning company",
  LAUNDROMAT: "Laundromat",
  STEWARD: "Cleaning steward",
  REPAIR: "Repair technician",
};

const digits = (phone: string) => phone.replace(/[^\d]/g, "");

export const telLink = (phone: string) => `tel:${phone}`;

/** wa.me click-to-chat link with a friendly pre-filled message. */
export function whatsappLink(b: Pick<Business, "name" | "whatsapp" | "phone">) {
  const number = digits(b.whatsapp || b.phone || "");
  const text = `Hi ${b.name}, I found you on ${SITE_NAME} and I'd like to ask about your services.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const directionsLink = (b: Pick<Business, "lat" | "lng">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;

/** +254712345678 -> +254 712 345 678 (display only). */
export function prettyPhone(phone: string) {
  const m = phone.match(/^\+(\d{3})(\d{3})(\d{3})(\d{3,})$/);
  return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

/** A same-site path from a ?next= parameter, or null (blocks "//evil.com" and "/\evil.com"). */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/")) return null;
  if (next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}
