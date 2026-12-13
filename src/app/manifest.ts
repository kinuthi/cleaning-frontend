import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/config";
import { SITE_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME.length > 12 ? "Cleaning App" : SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#011550",
    lang: "en-KE",
    categories: ["lifestyle", "shopping", "business"],
    icons: [
      { src: "/icon.png", sizes: "415x415", type: "image/png", purpose: "any" },
      { src: "/logo-mark.png", sizes: "415x415", type: "image/png", purpose: "maskable" },
    ],
  };
}
