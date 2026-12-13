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
  PRODUCT_SUBMITTED: { bg: "bg-sun-100 text-orange-700", icon: "📦" },
  PRODUCT_APPROVED: { bg: "bg-emerald-50 text-emerald-700", icon: "✅" },
  PRODUCT_REJECTED: { bg: "bg-red-50 text-red-700", icon: "⚠️" },
  ORDER_PLACED: { bg: "bg-sun-100 text-orange-700", icon: "🛒" },
  ORDER_ACCEPTED: { bg: "bg-emerald-50 text-emerald-700", icon: "👍" },
  ORDER_REJECTED: { bg: "bg-red-50 text-red-700", icon: "✖️" },
  ORDER_DISPATCHED: { bg: "bg-navy-100 text-navy-700", icon: "🚚" },
  ORDER_DELIVERED: { bg: "bg-navy-100 text-navy-700", icon: "📬" },
  ORDER_RECEIVED: { bg: "bg-emerald-50 text-emerald-700", icon: "🤝" },
  ORDER_COMPLETED: { bg: "bg-emerald-50 text-emerald-700", icon: "🎉" },
  ORDER_CANCELLED: { bg: "bg-slate-100 text-slate-600", icon: "🚫" },
  ORDER_PAID: { bg: "bg-emerald-50 text-emerald-700", icon: "💳" },
  ORDER_EXPIRED: { bg: "bg-slate-100 text-slate-600", icon: "⌛" },
  ORDER_DISPUTED: { bg: "bg-red-50 text-red-700", icon: "⚖️" },
  DEPOSIT_REVIEW: { bg: "bg-sun-100 text-orange-700", icon: "🔎" },
  BOOKING_PAID: { bg: "bg-emerald-50 text-emerald-700", icon: "📅" },
  BOOKING_ACCEPTED: { bg: "bg-emerald-50 text-emerald-700", icon: "👍" },
  BOOKING_REJECTED: { bg: "bg-red-50 text-red-700", icon: "✖️" },
  BOOKING_STARTED: { bg: "bg-navy-100 text-navy-700", icon: "🧽" },
  BOOKING_COMPLETED: { bg: "bg-navy-100 text-navy-700", icon: "✨" },
  BOOKING_CONFIRMED: { bg: "bg-emerald-50 text-emerald-700", icon: "🎉" },
  BOOKING_CANCELLED: { bg: "bg-slate-100 text-slate-600", icon: "🚫" },
  BOOKING_EXPIRED: { bg: "bg-slate-100 text-slate-600", icon: "⌛" },
  BOOKING_DISPUTED: { bg: "bg-red-50 text-red-700", icon: "⚖️" },
  BOOKING_REMINDER: { bg: "bg-sun-100 text-orange-700", icon: "⏰" },
  DISPUTE_RESOLVED: { bg: "bg-navy-100 text-navy-700", icon: "⚖️" },
  PAYMENT_RECEIVED: { bg: "bg-emerald-50 text-emerald-700", icon: "💳" },
  PAYMENT_FAILED: { bg: "bg-red-50 text-red-700", icon: "⚠️" },
  REFUND_ISSUED: { bg: "bg-emerald-50 text-emerald-700", icon: "↩️" },
  REFUND_PENDING: { bg: "bg-sun-100 text-orange-700", icon: "↩️" },
  PAYOUT_SENT: { bg: "bg-emerald-50 text-emerald-700", icon: "💰" },
  KYC_SUBMITTED: { bg: "bg-sun-100 text-orange-700", icon: "🪪" },
  KYC_APPROVED: { bg: "bg-emerald-50 text-emerald-700", icon: "🛡️" },
  KYC_REJECTED: { bg: "bg-red-50 text-red-700", icon: "🪪" },
  KYC_SUSPENDED: { bg: "bg-red-50 text-red-700", icon: "⛔" },
  REVIEW_RECEIVED: { bg: "bg-sun-100 text-orange-700", icon: "⭐" },
  REVIEW_REPORTED: { bg: "bg-red-50 text-red-700", icon: "🚩" },
  MESSAGE: { bg: "bg-navy-100 text-navy-700", icon: "💬" },
};

export function NotificationIcon({ type }: { type: string }) {
  const s = STYLE[type] ?? { bg: "bg-slate-100 text-slate-600", icon: "🔔" };
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-full text-base ${s.bg}`} aria-hidden>
      {s.icon}
    </span>
  );
}
