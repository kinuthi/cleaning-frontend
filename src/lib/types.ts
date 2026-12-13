export type Category = "CLEANING" | "LAUNDROMAT";
export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Business {
  id: string;
  name: string;
  slug: string;
  category: Category;
  services: string[];
  description: string;
  phone: string;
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
}
