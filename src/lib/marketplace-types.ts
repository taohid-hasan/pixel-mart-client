export interface PublicProductCategory {
  id: string;
  name: string;
  slug: string;
}

export type PublicProductSort =
  | "newest"
  | "best_selling"
  | "price_asc"
  | "price_desc";

export interface PublicCategory extends PublicProductCategory {
  description?: string;
  active?: boolean;
  sortOrder?: number;
}

export interface PublicProductListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductCreator {
  id: string;
  name: string;
  image: string | null;
  storeName: string | null;
}

export interface PublicProduct {
  id: string;
  sellerId: string;
  name: string;
  category: PublicProductCategory;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  status: string;
  isFeatured: boolean;
  salesCount: number;
  rating: number;
  reviewCount: number;
  creator?: ProductCreator;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface FeaturedSeller {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  storeName: string;
  storeDescription: string | null;
  approvedProductsCount: number;
  totalSales: number;
  averageRating: number;
  joinedAt: string | null;
}

export interface ProductReview {
  id: string;
  productId: string;
  buyerId?: string;
  rating: number;
  comment: string;
  product: {
    id: string;
    name: string;
    thumbnail: string;
  };
  reviewer: {
    id: string;
    name: string;
    image: string | null;
  };
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CartItem {
  productId: string;
  name: string;
  thumbnail: string;
  category: PublicProductCategory;
  creator: ProductCreator | null;
  fileType: string;
  fileSize: number;
  price: number;
  discountPrice: number | null;
  effectivePrice: number;
  addedAt: string | null;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  finalAmount: number;
  exchangeRate?: number;
  bdtAmount?: number;
}

export interface CartState {
  items: CartItem[];
  summary: CartSummary;
}

export interface CheckoutInitInput {
  phone?: string;
}

export interface CheckoutSession {
  orderId: string;
  transactionId: string;
  subtotal: number;
  discount: number;
  finalAmount: number;
  currency: string;
  gatewayUrl: string;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "completed"
  | "failed"
  | "cancelled";

export interface OrderItem {
  productId: string;
  sellerId: string;
  name: string;
  thumbnail: string | null;
  fileType: string;
  fileSize: number;
  price: number;
  discountPrice: number | null;
  unitAmount: number;
  commissionRate: number;
  platformCommission: number;
  sellerEarning: number;
  lastDownloadedAt: string | null;
  downloadCount: number;
}

export interface OrderPaymentDetails {
  gateway?: string;
  transactionId?: string;
  validationId?: string;
  bankTranId?: string | null;
  cardType?: string | null;
  cardBrand?: string | null;
  cardIssuer?: string | null;
  cardIssuerCountry?: string | null;
  currency?: string;
  paidAmount?: number;
  validatedAt?: string;
}

export interface Order {
  id: string;
  buyerId: string;
  transactionId: string;
  status: OrderStatus;
  currency: string;
  subtotal: number;
  discount: number;
  finalAmount: number;
  totalCommission: number;
  totalSellerEarning: number;
  paymentMethod: string;
  paymentDetails: OrderPaymentDetails | null;
  items: OrderItem[];
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}
