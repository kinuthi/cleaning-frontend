export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "My Cleaning Company";
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
export const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
export const MAPS_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";
export const COUNTRY = (process.env.NEXT_PUBLIC_COUNTRY || "ke").toLowerCase();

/** Default map centre when we don't know where the user is (Nairobi CBD). */
export const DEFAULT_CENTER = { lat: -1.286389, lng: 36.817223 };

/** Public address of the live site, used for canonical URLs, the sitemap and share images. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.cleaningapp.co.ke").replace(/\/+$/, "");

/** Company contact details shown in the footer and given to search engines. */
export const CONTACT_PHONE = "+254714292607";
export const CONTACT_EMAIL = "info@cleaningapp.co.ke";
