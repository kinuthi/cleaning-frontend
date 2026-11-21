import { useId } from "react";
import { SITE_NAME } from "@/lib/config";

/** Placeholder brand mark: a clean water droplet with an amber sparkle on navy. */
export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  const id = useId();
  const bg = `${id}-bg`;
  const drop = `${id}-drop`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0f2557" />
          <stop offset="0.55" stopColor="#1f3a87" />
          <stop offset="1" stopColor="#3a5fc0" />
        </linearGradient>
        <linearGradient id={drop} x1="24" y1="9" x2="24" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe6f7" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${bg})`} />
      {/* soft background bubbles */}
      <circle cx="11.5" cy="35" r="3" fill="#ffffff" opacity="0.18" />
      <circle cx="9" cy="27.5" r="1.6" fill="#ffffff" opacity="0.22" />
      {/* droplet */}
      <path d="M23 8.5C23 8.5 12.5 20.6 12.5 28.2a10.5 10.5 0 0 0 21 0C33.5 20.6 23 8.5 23 8.5Z" fill={`url(#${drop})`} />
      {/* shine on the droplet */}
      <path d="M17.6 28.4a5.5 5.5 0 0 0 5.4 5.4" fill="none" stroke="#fdbe25" strokeWidth="2.4" strokeLinecap="round" />
      {/* amber sparkle */}
      <path
        d="M37 7.5c.45 3.2 1.8 4.55 5 5-3.2.45-4.55 1.8-5 5-.45-3.2-1.8-4.55-5-5 3.2-.45 4.55-1.8 5-5Z"
        fill="#fdbe25"
      />
      <path d="M39.5 21.5c.2 1.3.75 1.85 2 2-1.25.15-1.8.7-2 2-.2-1.3-.75-1.85-2-2 1.25-.15 1.8-.7 2-2Z" fill="#fed166" />
    </svg>
  );
}

/** Mark + wordmark. `tone="light"` is for dark backgrounds (footer). */
export function Logo({ tone = "dark", tagline = true }: { tone?: "dark" | "light"; tagline?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark
        size={40}
        className={`shrink-0 rounded-[11px] ${tone === "light" ? "ring-1 ring-white/25" : "drop-shadow-sm"}`}
      />
      <span className="leading-tight">
        <span className={`block text-[17px] font-bold tracking-tight ${tone === "light" ? "text-white" : "text-navy-900"}`}>
          {SITE_NAME}
        </span>
        {tagline && (
          <span className={`block text-xs font-medium ${tone === "light" ? "text-sun-400" : "text-navy-600"}`}>
            Cleaners &amp; laundromats near you
          </span>
        )}
      </span>
    </span>
  );
}
