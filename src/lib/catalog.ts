import type { BookingStatus, Category, KycDocumentKind, KycStatus, OrderStatus, PriceUnit, Product, ProductKind, RentalUnit, VendorType } from "./types";

/** Every marketplace category in the PRD (§3), in home-page order. */
export const MARKETPLACE: { key: string; title: string; text: string; href: string }[] = [
  { key: "CLEANING", title: "Cleaning companies", text: "Homes, offices, carpets, sofas, fumigation, move-outs.", href: "/search?category=CLEANING" },
  { key: "LAUNDROMAT", title: "Laundromats", text: "Wash & fold, dry cleaning, ironing, duvets, collection.", href: "/search?category=LAUNDROMAT" },
  { key: "STEWARD", title: "Cleaning stewards", text: "Independent cleaners for one-off or regular work.", href: "/search?category=STEWARD" },
  { key: "RENT_MACHINE", title: "Rent a machine", text: "Scrubbers, carpet extractors, pressure washers by the day.", href: "/shop?kind=RENT_MACHINE" },
  { key: "SALE_MACHINE", title: "Buy a machine", text: "New and used cleaning and laundry machines.", href: "/shop?kind=SALE_MACHINE" },
  { key: "DETERGENT", title: "Detergents & supplies", text: "Floor cleaners, degreasers, disinfectants and more.", href: "/shop?kind=DETERGENT" },
  { key: "REPAIR", title: "Machine repairs", text: "Technicians for scrubbers, vacuums, washers and dryers.", href: "/search?category=REPAIR" },
];

export const CATEGORY_PLURAL: Record<Category, string> = {
  CLEANING: "Cleaning companies",
  LAUNDROMAT: "Laundromats",
  STEWARD: "Cleaning stewards",
  REPAIR: "Repair technicians",
};

export const PRODUCT_KIND_LABEL: Record<ProductKind, string> = {
  RENT_MACHINE: "Machine for rent",
  SALE_MACHINE: "Machine for sale",
  DETERGENT: "Detergent / supply",
};

export const PRODUCT_KIND_PLURAL: Record<ProductKind, string> = {
  RENT_MACHINE: "Machines for rent",
  SALE_MACHINE: "Machines for sale",
  DETERGENT: "Detergents & supplies",
};

/** Suggested categories for the product form (vendors can type their own). */
export const PRODUCT_CATEGORIES: Record<ProductKind, string[]> = {
  RENT_MACHINE: [
    "Ride-on floor scrubber",
    "Walk-behind floor scrubber",
    "Carpet extractor",
    "Industrial vacuum cleaner",
    "Pressure washer",
    "Steam cleaner",
    "Single-disc floor machine",
    "Other commercial equipment",
  ],
  SALE_MACHINE: [
    "Floor scrubber",
    "Carpet extractor",
    "Industrial vacuum cleaner",
    "Pressure washer",
    "Steam cleaner",
    "Single-disc machine",
    "Commercial laundry machine",
    "Industrial dryer",
  ],
  DETERGENT: [
    "Floor cleaner",
    "Degreaser",
    "Toilet cleaner",
    "Glass cleaner",
    "Carpet shampoo",
    "Laundry detergent",
    "Disinfectant",
    "Upholstery chemical",
    "Cleaning accessories",
    "General supplies",
  ],
};

export const VENDOR_TYPE_LABEL: Record<VendorType, string> = {
  CLEANING_COMPANY: "Cleaning company",
  LAUNDROMAT: "Laundromat",
  STEWARD: "Cleaning steward",
  MACHINE_OWNER: "Machine rental & sales",
  DETERGENT_SUPPLIER: "Detergent supplier",
  REPAIR_TECHNICIAN: "Repair technician",
};

/** What each vendor type sells. Mirrors VENDOR_OFFERS in the API. */
export const VENDOR_OFFERS: Record<VendorType, { services: Category[]; products: ProductKind[] }> = {
  CLEANING_COMPANY: { services: ["CLEANING"], products: [] },
  LAUNDROMAT: { services: ["LAUNDROMAT"], products: [] },
  STEWARD: { services: ["STEWARD"], products: [] },
  REPAIR_TECHNICIAN: { services: ["REPAIR"], products: [] },
  MACHINE_OWNER: { services: [], products: ["RENT_MACHINE", "SALE_MACHINE"] },
  DETERGENT_SUPPLIER: { services: [], products: ["DETERGENT"] },
};

export const RENTAL_UNIT_LABEL: Record<RentalUnit, { one: string; many: string; per: string }> = {
  DAY: { one: "day", many: "days", per: "/ day" },
  WEEK: { one: "week", many: "weeks", per: "/ week" },
  MONTH: { one: "month", many: "months", per: "/ month" },
};

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
  AWAITING_PAYMENT: { label: "Awaiting payment", tone: "bg-amber-50 text-amber-800" },
  PENDING: { label: "Paid · awaiting vendor", tone: "bg-sun-100 text-orange-800" },
  ACCEPTED: { label: "Accepted", tone: "bg-navy-100 text-navy-800" },
  DISPATCHED: { label: "On the way", tone: "bg-sky-100 text-sky-800" },
  DELIVERED: { label: "Delivered", tone: "bg-emerald-50 text-emerald-700" },
  COMPLETED: { label: "Completed", tone: "bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "Declined", tone: "bg-red-50 text-red-700" },
  CANCELLED: { label: "Cancelled", tone: "bg-slate-100 text-slate-600" },
  DEPOSIT_REVIEW: { label: "Deposit claim", tone: "bg-amber-50 text-amber-800" },
  DISPUTED: { label: "Disputed", tone: "bg-red-50 text-red-700" },
  REFUNDED: { label: "Refunded", tone: "bg-slate-100 text-slate-600" },
  EXPIRED: { label: "Expired", tone: "bg-slate-100 text-slate-500" },
};

export const BOOKING_STATUS_META: Record<BookingStatus, { label: string; tone: string }> = {
  PENDING_PAYMENT: { label: "Awaiting payment", tone: "bg-amber-50 text-amber-800" },
  PAID: { label: "Paid · awaiting vendor", tone: "bg-sun-100 text-orange-800" },
  ACCEPTED: { label: "Confirmed", tone: "bg-navy-100 text-navy-800" },
  IN_PROGRESS: { label: "In progress", tone: "bg-sky-100 text-sky-800" },
  COMPLETED: { label: "Done · confirm", tone: "bg-emerald-50 text-emerald-700" },
  CONFIRMED: { label: "Completed", tone: "bg-emerald-100 text-emerald-800" },
  REVIEWED: { label: "Reviewed", tone: "bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "Declined", tone: "bg-red-50 text-red-700" },
  CANCELLED: { label: "Cancelled", tone: "bg-slate-100 text-slate-600" },
  DISPUTED: { label: "Disputed", tone: "bg-red-50 text-red-700" },
  REFUNDED: { label: "Refunded", tone: "bg-slate-100 text-slate-600" },
  EXPIRED: { label: "Expired", tone: "bg-slate-100 text-slate-500" },
};

export const PRICE_UNIT_LABEL: Record<PriceUnit, { per: string; noun: string; plural: string }> = {
  JOB: { per: "per job", noun: "job", plural: "jobs" },
  HOUR: { per: "per hour", noun: "hour", plural: "hours" },
  DAY: { per: "per day", noun: "day", plural: "days" },
  KG: { per: "per kg", noun: "kg", plural: "kg" },
  ITEM: { per: "per item", noun: "item", plural: "items" },
  ROOM: { per: "per room", noun: "room", plural: "rooms" },
  SQM: { per: "per m²", noun: "m²", plural: "m²" },
  VISIT: { per: "per visit", noun: "visit", plural: "visits" },
};

export const KYC_DOC_LABEL: Record<KycDocumentKind, string> = {
  NATIONAL_ID: "National ID or passport",
  BUSINESS_REGISTRATION: "Business registration certificate",
  KRA_PIN: "KRA PIN certificate",
  BUSINESS_PERMIT: "County business permit",
  GOOD_CONDUCT: "Certificate of good conduct",
  TRAINING_CERTIFICATE: "Cleaning training certificate",
  TECHNICAL_CERTIFICATE: "Technical / trade certificate",
  PRODUCT_CERTIFICATION: "Product certification (e.g. KEBS)",
  PROOF_OF_OWNERSHIP: "Proof of machine ownership",
  OTHER: "Other document",
};

export const KYC_STATUS_META: Record<KycStatus, { label: string; tone: string }> = {
  NOT_SUBMITTED: { label: "Not submitted", tone: "bg-slate-100 text-slate-600" },
  SUBMITTED: { label: "In review", tone: "bg-sun-100 text-orange-800" },
  APPROVED: { label: "Verified", tone: "bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "Needs changes", tone: "bg-red-50 text-red-700" },
  SUSPENDED: { label: "Suspended", tone: "bg-red-100 text-red-800" },
};

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const fmtDateTime = (d: string | Date | undefined) =>
  d ? new Date(d).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

/** "Mon 15 Dec" for a YYYY-MM-DD date (no timezone shift). */
export const fmtDay = (ymd: string) =>
  new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export const ksh = (n: number | undefined | null) => `KSh ${(n ?? 0).toLocaleString("en-KE")}`;

export const fmtDate = (d: string | Date | undefined) =>
  d ? new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" }) : "—";

/** "KSh 3,000 / day · KSh 15,000 / week" or "KSh 850 / 5 L". */
export function priceLine(p: Pick<Product, "kind" | "price" | "rates" | "unit">) {
  if (p.kind === "RENT_MACHINE") {
    return (["day", "week", "month"] as const)
      .filter((k) => p.rates[k])
      .map((k) => `${ksh(p.rates[k])} / ${k}`)
      .join(" · ");
  }
  return `${ksh(p.price)}${p.unit ? ` / ${p.unit}` : ""}`;
}

/** Lowest rental period's rate, for "from KSh … / day". */
export function fromPrice(p: Pick<Product, "kind" | "price" | "rates">) {
  if (p.kind !== "RENT_MACHINE") return { amount: p.price ?? 0, per: "" };
  for (const k of ["day", "week", "month"] as const) if (p.rates[k]) return { amount: p.rates[k]!, per: `/ ${k}` };
  return { amount: 0, per: "" };
}

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Mon–Fri 08:00–17:00, Sat 09:00–13:00" from weekly hours (Monday first). */
export function hoursSummary(weekly: { day: number; open: string; close: string }[]) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const rows = order.map((d) => weekly.find((w) => w.day === d)).filter(Boolean) as { day: number; open: string; close: string }[];
  const groups: { from: number; to: number; open: string; close: string }[] = [];
  for (const r of rows) {
    const g = groups[groups.length - 1];
    const idx = order.indexOf(r.day);
    if (g && g.open === r.open && g.close === r.close && order.indexOf(g.to) === idx - 1) g.to = r.day;
    else groups.push({ from: r.day, to: r.day, open: r.open, close: r.close });
  }
  return groups.map((g) => `${DAY_SHORT[g.from]}${g.to !== g.from ? `–${DAY_SHORT[g.to]}` : ""} ${g.open}–${g.close}`).join(", ");
}
