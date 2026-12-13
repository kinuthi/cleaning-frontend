const STYLE: Record<string, { bg: string; icon: string }> = {
  WELCOME: { bg: "bg-navy-100 text-navy-700", icon: "👋" },
  OWNER_REGISTERED: { bg: "bg-navy-100 text-navy-700", icon: "👤" },
  VENDOR_REGISTERED: { bg: "bg-navy-100 text-navy-700", icon: "🏢" },
  CUSTOMER_REGISTERED: { bg: "bg-sun-100 text-orange-700", icon: "🙋" },
  LISTING_SUBMITTED: { bg: "bg-sun-100 text-orange-700", icon: "📝" },
  LISTING_UPDATED: { bg: "bg-sun-100 text-orange-700", icon: "✏️" },
  LISTING_APPROVED: { bg: "bg-emerald-50 text-emerald-700", icon: "✅" },
  LISTING_REJECTED: { bg: "bg-red-50 text-red-700", icon: "⚠️" },
  LISTING_FEATURED: { bg: "bg-sun-100 text-orange-700", icon: "⭐" },
  LISTING_VERIFIED: { bg: "bg-navy-100 text-navy-700", icon: "✔️" },
};

export function NotificationIcon({ type }: { type: string }) {
  const s = STYLE[type] ?? { bg: "bg-slate-100 text-slate-600", icon: "🔔" };
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-base ${s.bg}`} aria-hidden>
      {s.icon}
    </span>
  );
}
