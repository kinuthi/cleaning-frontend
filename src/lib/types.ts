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

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "OWNER" | "ADMIN";
}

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
