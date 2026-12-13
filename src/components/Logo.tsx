import Image from "next/image";
import { SITE_NAME } from "@/lib/config";

/** Brand mark: the mascot cropped from the full logo (public/logo-mark.png). */
export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-navy-100 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image src="/logo-mark.png" alt="" width={size} height={size} className="h-full w-full object-contain" aria-hidden="true" />
    </span>
  );
}

/**
 * Full logo (mascot + "Cleaning Company App" wordmark) from public/logo.png.
 * `tone="light"` is for dark backgrounds (footer, auth panel): the logo sits on a white card.
 * `tagline` is kept for call-site compatibility; the image already carries the wordmark.
 */
export function Logo({ tone = "dark" }: { tone?: "dark" | "light"; tagline?: boolean }) {
  const img = (
    <Image src="/logo.png" alt={SITE_NAME} width={1250} height={440} priority className="h-11 w-auto" />
  );
  if (tone === "light") {
    return <span className="inline-flex rounded-xl bg-white px-3 py-1.5 shadow-sm">{img}</span>;
  }
  return <span className="inline-flex items-center">{img}</span>;
}
