export interface SellerProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface SellerProduct {
  id: string;
  sellerId: string;
  name: string;
  category: SellerProductCategory;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  status: "pending" | "approved" | "rejected" | "archived";
  salesCount: number;
  rating: number;
  reviewCount: number;
  createdAt: string | null;
  updatedAt: string | null;
  hasProductFile: boolean;
  rejectionReason: string | null;
  reviewedAt: string | null;
  archivedAt: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}
