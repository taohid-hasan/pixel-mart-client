import type {
  FeaturedSeller,
  ProductReview,
  PublicProduct,
} from "@/lib/marketplace-types";
import type { ApiEnvelope, SellerProduct } from "@/lib/product-types";
import { api, ApiError } from "./client";

export interface SellerProductCounts {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  archived: number;
}

export interface SellerMonthlyPoint {
  month: string;
  sales: number;
  revenue: number;
  earnings: number;
}

export interface SellerBestSeller {
  productId: string;
  name: string;
  thumbnail: string | null;
  sales: number;
  revenue: number;
  earnings: number;
}

export interface SellerSaleRow {
  orderId: string;
  transactionId: string;
  productId: string;
  productName: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string | null;
  unitAmount: number;
  platformCommission: number;
  sellerEarning: number;
  soldAt: string | null;
}

export interface SellerEarningRow {
  orderId: string;
  transactionId: string;
  productId: string;
  productName: string;
  grossAmount: number;
  platformCommission: number;
  sellerEarning: number;
  commissionRate: number;
  earnedAt: string | null;
}

export interface SellerAnalytics {
  productCounts: SellerProductCounts;
  sales: number;
  grossRevenue: number;
  commission: number;
  earnings: number;
  averageRating: number;
  reviewCount: number;
  monthlyChart: SellerMonthlyPoint[];
  bestSellers: SellerBestSeller[];
  salesTable: SellerSaleRow[];
  earningsHistory: SellerEarningRow[];
}

export interface SellerAnalyticsParams {
  limit?: number;
  months?: number;
}

export interface SellerListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function toNumber(value: unknown, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export async function getSellerAnalytics(
  params: SellerAnalyticsParams = {},
): Promise<SellerAnalytics> {
  const limit = params.limit ?? 10;
  const months = params.months ?? 12;
  const response = await api.get<ApiEnvelope<SellerAnalytics>>(
    "/seller/analytics",
    { query: { limit, months } },
  );
  const data = response.data;
  if (!data) {
    throw new ApiError("Could not load seller analytics.", 500);
  }

  const counts = data.productCounts ?? {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    archived: 0,
  };

  return {
    productCounts: {
      total: toNumber(counts.total),
      pending: toNumber(counts.pending),
      approved: toNumber(counts.approved),
      rejected: toNumber(counts.rejected),
      archived: toNumber(counts.archived),
    },
    sales: toNumber(data.sales),
    grossRevenue: toNumber(data.grossRevenue),
    commission: toNumber(data.commission),
    earnings: toNumber(data.earnings),
    averageRating: toNumber(data.averageRating),
    reviewCount: toNumber(data.reviewCount),
    monthlyChart: Array.isArray(data.monthlyChart) ? data.monthlyChart : [],
    bestSellers: Array.isArray(data.bestSellers) ? data.bestSellers : [],
    salesTable: Array.isArray(data.salesTable) ? data.salesTable : [],
    earningsHistory: Array.isArray(data.earningsHistory)
      ? data.earningsHistory
      : [],
  };
}

export interface SellerReviewListParams {
  productId?: string;
  rating?: number;
  page?: number;
  limit?: number;
}

export interface SellerReviewPage {
  items: ProductReview[];
  meta: SellerListMeta;
}

export async function getSellerReviews(
  params: SellerReviewListParams = {},
): Promise<SellerReviewPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const response = await api.get<ApiEnvelope<ProductReview[]>>(
    "/seller/reviews",
    {
      query: {
        productId: params.productId || undefined,
        rating: params.rating,
        page,
        limit,
      },
    },
  );
  const items = response.data ?? [];
  const responseMeta = (response.meta ?? {}) as Partial<SellerListMeta>;
  const total = toNumber(responseMeta.total, items.length);
  return {
    items,
    meta: {
      page: toNumber(responseMeta.page, page),
      limit: toNumber(responseMeta.limit, limit),
      total,
      totalPages: Math.max(
        1,
        toNumber(responseMeta.totalPages, Math.ceil(total / limit)),
      ),
    },
  };
}

export interface SellerProductListParams {
  page?: number;
  limit?: number;
  status?: SellerProduct["status"];
  search?: string;
}

export interface SellerProductPage {
  items: SellerProduct[];
  meta: SellerListMeta;
}

export async function getSellerProducts(
  params: SellerProductListParams = {},
): Promise<SellerProductPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<SellerProduct[]>>(
    "/seller/products",
    {
      query: {
        page,
        limit,
        status: params.status,
        search: params.search?.trim() || undefined,
      },
    },
  );
  const items = response.data ?? [];
  const responseMeta = (response.meta ?? {}) as Partial<SellerListMeta>;
  const total = toNumber(responseMeta.total, items.length);
  return {
    items,
    meta: {
      page: toNumber(responseMeta.page, page),
      limit: toNumber(responseMeta.limit, limit),
      total,
      totalPages: Math.max(
        1,
        toNumber(responseMeta.totalPages, Math.ceil(total / limit)),
      ),
    },
  };
}

export interface PublicSellerProfile {
  seller: FeaturedSeller;
  products: PublicProduct[];
}

export async function getPublicSellerProfile(
  sellerId: string,
): Promise<PublicSellerProfile> {
  const response = await api.get<ApiEnvelope<PublicSellerProfile>>(
    `/sellers/${encodeURIComponent(sellerId)}`,
  );
  const data = response.data;
  if (!data?.seller) {
    throw new ApiError("Seller not found.", 404);
  }
  return {
    seller: data.seller,
    products: Array.isArray(data.products) ? data.products : [],
  };
}
