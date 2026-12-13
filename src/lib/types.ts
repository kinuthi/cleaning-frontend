export type Category = "CLEANING" | "LAUNDROMAT" | "STEWARD" | "REPAIR";
export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED";

export type PriceUnit = "JOB" | "HOUR" | "DAY" | "KG" | "ITEM" | "ROOM" | "SQM" | "VISIT";

export interface Offering {
  id: string;
  name: string;
  description?: string;
  price: number;
  unit: PriceUnit;
  minQuantity: number;
  durationMinutes: number;
  active: boolean;
}

export interface WeeklyHours {
  day: number; // 0 = Sunday
  open: string; // HH:MM
  close: string;
}

export interface Availability {
  weekly: WeeklyHours[];
  slotMinutes: number;
  capacity: number;
  blockedDates: string[];
  leadHours: number;
}

export interface StewardProfile {
  skills: string[];
  experienceYears?: number;
  languages: string[];
  bringsSupplies: boolean;
  coverageKm: number;
}

export const REVIEW_CRITERIA = ["quality", "punctuality", "professionalism", "communication", "value"] as const;
export type ReviewCriterion = (typeof REVIEW_CRITERIA)[number];
export type Rating = { count: number; overall: number } & Partial<Record<ReviewCriterion, number>>;

export interface Business {
  id: string;
  name: string;
  slug: string;
  category: Category;
  services: string[];
  description: string;
  /** Hidden on bookable listings until a booking is paid. */
  phone?: string;
  bookable: boolean;
  offerings: Offering[];
  fromPrice?: number;
  profile?: StewardProfile;
  availability?: Partial<Availability>;
  rating?: Rating;
  completedJobs: number;
  whatsapp?: string;
  email?: string;
  website?: string;
  address: string;
  city?: string;
  lat: number;
  lng: number;
  hours: string;
  photos: string[];
  featured: boolean;
  verified: boolean;
  distanceKm?: number;
}

export interface OwnerBusiness extends Business {
  status: ListingStatus;
  rejectionReason?: string;
  stats: { views: number; calls: number; whatsapp: number; directions: number };
  createdAt: string;
  updatedAt: string;
  owner?: { name?: string; email?: string; phone?: string } | null;
  phone: string;
  availability?: Availability;
}

export type Role = "CUSTOMER" | "VENDOR" | "ADMIN";
export type VendorType =
  | "CLEANING_COMPANY"
  | "LAUNDROMAT"
  | "STEWARD"
  | "MACHINE_OWNER"
  | "DETERGENT_SUPPLIER"
  | "REPAIR_TECHNICIAN";

export interface UserLocation {
  address?: string;
  city: string;
  lat?: number;
  lng?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  vendorType?: VendorType;
  location?: UserLocation;
}

export type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
} & (
  | { accountType: "CUSTOMER"; location: UserLocation }
  | { accountType: "VENDOR"; vendorType: VendorType; location?: UserLocation }
);

export interface BusinessInput {
  name: string;
  category: Category;
  services: string[];
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  hours: string;
  photos: string[];
  offerings: (Omit<Offering, "id"> & { id?: string })[];
  profile?: StewardProfile;
  availability?: Availability;
}

/* ------------------------------------------------------------ Products */

export type ProductKind = "RENT_MACHINE" | "SALE_MACHINE" | "DETERGENT";
export type RentalUnit = "DAY" | "WEEK" | "MONTH";

export interface DeliveryOptions {
  pickup: boolean;
  offered: boolean;
  baseFee: number;
  perKm: number;
  radiusKm: number;
  leadDays: number;
}

export interface Product {
  id: string;
  slug: string;
  kind: ProductKind;
  name: string;
  category: string;
  brand?: string;
  modelName?: string;
  description: string;
  specs: string[];
  photos: string[];
  price?: number;
  unit?: string;
  stock: number;
  condition?: "NEW" | "USED";
  warrantyMonths?: number;
  rates: { day?: number; week?: number; month?: number };
  deposit: number;
  units: number;
  rentalTerms: string;
  delivery: DeliveryOptions;
  city?: string;
  lat: number;
  lng: number;
  featured: boolean;
  vendor?: { id: string; name: string };
  distanceKm?: number;
}

export interface OwnerProduct extends Product {
  address: string;
  status: ListingStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  orders?: { open: number; total: number };
  owner?: { name?: string; email?: string; phone?: string } | null;
}

export interface ProductInput {
  kind: ProductKind;
  name: string;
  category: string;
  brand: string;
  modelName: string;
  description: string;
  specs: string[];
  photos: string[];
  price: number | null;
  unit: string;
  stock: number;
  condition: "NEW" | "USED" | null;
  warrantyMonths: number | null;
  rates: { day: number | null; week: number | null; month: number | null };
  deposit: number;
  units: number;
  rentalTerms: string;
  delivery: DeliveryOptions;
  address: string;
  city: string;
  lat: number;
  lng: number;
}

/* -------------------------------------------------------------- Orders */

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PENDING"
  | "ACCEPTED"
  | "DISPATCHED"
  | "DELIVERED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED"
  | "DEPOSIT_REVIEW"
  | "DISPUTED"
  | "REFUNDED"
  | "EXPIRED";
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED" | "PARTIALLY_REFUNDED";
export interface Dispute {
  reason?: string;
  openedAt?: string;
  resolution?: string;
  resolvedAt?: string;
}
export type Fulfilment = "DELIVERY" | "PICKUP";

export interface Quote {
  ok: boolean;
  problems: string[];
  unitPrice: number;
  quantity: number;
  rental?: { unit: RentalUnit; count: number; start: string; end: string; available: number };
  fulfilment: Fulfilment;
  distanceKm?: number;
  estimatedDate?: string;
  subtotal: number;
  deliveryFee: number;
  deposit: number;
  total: number;
  commissionRate: number;
  commission: number;
  vendorAmount: number;
}

export interface OrderPerson {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
}

export interface Order {
  id: string;
  number: string;
  kind: ProductKind;
  status: OrderStatus;
  item: { name: string; slug?: string; photo?: string; category?: string; unitPrice: number; unit?: string };
  productId: string;
  quantity: number;
  rental?: { unit: RentalUnit; count: number; start: string; end: string };
  fulfilment: Fulfilment;
  delivery: { city?: string; address?: string; lat?: number; lng?: number; distanceKm?: number; estimatedDate?: string };
  notes: string;
  amounts: { subtotal: number; deliveryFee: number; deposit: number; total: number; commissionRate: number; commission: number; vendorAmount: number; refunded?: number };
  paymentStatus: PaymentStatus;
  expiresAt?: string;
  rejectionReason?: string;
  depositClaim?: { kept?: number; note?: string; at?: string };
  dispute?: Dispute;
  receivedAt?: string;
  returnedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
  reviewId?: string;
  history: { status: OrderStatus; at: string; note?: string }[];
  customer: OrderPerson | null;
  vendor: OrderPerson | null;
  contactUnlocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VendorInsights {
  reach: { views: number; calls: number; whatsapp: number };
  earningsThisMonth: number;
  earningsLastMonth: number;
  earningsByDay: { day: string; total: number }[];
  topServices: { name: string; count: number; revenue: number }[];
  customers: number;
  repeatCustomers: number;
  averageJobValue: number;
  completionRate: number | null;
  acceptanceRate: number | null;
}

export interface VendorSummary {
  insights?: VendorInsights;
  vendorType?: VendorType;
  offers: { services: Category[]; products: ProductKind[] };
  listings: Partial<Record<ListingStatus, number>>;
  products: Partial<Record<ListingStatus, number>>;
  orders: Partial<Record<OrderStatus, number>>;
  bookings: Partial<Record<BookingStatus, number>>;
  earnings: { gross: number; commission: number; net: number; balance: number };
  kyc?: { status: KycStatus; missing: KycDocumentKind[]; rejectionReason?: string };
  rating?: { count: number; overall: number };
  recentOrders: Order[];
  upcomingBookings: Booking[];
}

/* ------------------------------------------------------------ Bookings */

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CONFIRMED"
  | "REVIEWED"
  | "REJECTED"
  | "CANCELLED"
  | "DISPUTED"
  | "REFUNDED"
  | "EXPIRED";

export interface BookingItem {
  offering: string;
  name: string;
  unit: PriceUnit;
  price: number;
  quantity: number;
  total: number;
}

export interface Booking {
  id: string;
  number: string;
  status: BookingStatus;
  category: Category;
  business: { id: string; name: string; slug: string };
  items: BookingItem[];
  date: string;
  slot: string;
  startsAt: string;
  durationMinutes?: number;
  address?: string;
  city?: string;
  lat?: number;
  lng?: number;
  notes: string;
  amounts: { subtotal: number; total: number; commissionRate: number; commission: number; vendorAmount: number; refunded?: number };
  paymentStatus: PaymentStatus;
  expiresAt?: string;
  rejectionReason?: string;
  cancelReason?: string;
  dispute?: Dispute;
  completedAt?: string;
  confirmedAt?: string;
  reviewId?: string;
  refundIfCancelled?: number;
  history: { status: BookingStatus; at: string; note?: string }[];
  customer: OrderPerson | null;
  vendor: OrderPerson | null;
  contactUnlocked: boolean;
  createdAt: string;
}

/* ------------------------------------------------------------ Payments */

export type PaymentTarget = { type: "BOOKING" | "ORDER"; id: string };
export interface Payment {
  reference: string;
  amount: number;
  method: "MPESA" | "CARD";
  status: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";
  failureReason?: string;
  checkoutUrl?: string;
  provider: "payd" | "fake";
  targets: (PaymentTarget & { amount: number })[];
  createdAt: string;
}

/* ----------------------------------------------------------------- KYC */

export type KycStatus = "NOT_SUBMITTED" | "SUBMITTED" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type KycDocumentKind =
  | "NATIONAL_ID"
  | "BUSINESS_REGISTRATION"
  | "KRA_PIN"
  | "BUSINESS_PERMIT"
  | "GOOD_CONDUCT"
  | "TRAINING_CERTIFICATE"
  | "TECHNICAL_CERTIFICATE"
  | "PRODUCT_CERTIFICATION"
  | "PROOF_OF_OWNERSHIP"
  | "OTHER";

export interface Kyc {
  status: KycStatus;
  legalName?: string;
  contactPerson?: string;
  idNumber?: string;
  registrationNumber?: string;
  coverageAreas: string[];
  payoutPhone?: string;
  documents: { id: string; kind: KycDocumentKind; fileName?: string; mime?: string; uploadedAt?: string; url?: string; fileKey?: string }[];
  required: KycDocumentKind[];
  missing: KycDocumentKind[];
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

/* ------------------------------------------------------------- Reviews */

export interface Review {
  id: string;
  scores: Record<ReviewCriterion, number>;
  overall: number;
  comment: string;
  reply?: { body: string; at: string };
  customerName: string;
  hidden?: boolean;
  hiddenReason?: string;
  reported?: boolean;
  target?: { type: "BOOKING" | "ORDER"; id: string };
  vendor?: { name?: string };
  business?: { name?: string; slug?: string } | null;
  createdAt: string;
}

/* ------------------------------------------------------------ Money */

export interface Earnings {
  balance: number;
  earned: number;
  commission: number;
  paidOut: number;
  lines: { id: string; amount: number; kind: string; target?: { type: string; id: string }; category?: string; memo?: string; createdAt: string }[];
  payouts: { id: string; amount: number; status: string; reference?: string; phone?: string; createdAt: string; completedAt?: string }[];
}

export interface CartLine {
  id: string;
  product: { id: string; name: string; slug: string; kind: ProductKind; photo?: string; unit?: string; vendor: { id: string; name?: string }; delivery: DeliveryOptions };
  quantity: number;
  rental?: { unit: RentalUnit; count: number; start: string };
  fulfilment: Fulfilment;
  quote: Quote;
}
export interface Cart {
  items: CartLine[];
  total: number;
  ok: boolean;
}

export interface PlatformSettings {
  commission: Record<Category | ProductKind, number>;
  paymentTimeoutMinutes: number;
  autoReleaseHours: number;
  freeCancelHours: number;
  lateCancelRefundPercent: number;
  depositReviewDays: number;
}
