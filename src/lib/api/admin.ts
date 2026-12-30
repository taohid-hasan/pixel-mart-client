import type { Order } from "@/lib/marketplace-types";
import type { ApiEnvelope } from "@/lib/product-types";
import { api, ApiError } from "./client";

export type AdminRole = "buyer" | "seller" | "admin";
export type AdminUserStatus = "active" | "blocked";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  phone: string | null;
  bio: string | null;
  emailVerified: boolean;
  totalSales: number;
  totalEarnings: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminProductCounts {
  products: number;
  pending: number;
  approved: number;
  rejected: number;
  archived: number;
}

export interface AdminMonthlyRevenuePoint {
  month: string;
  orders: number;
  revenue: number;
  platformCommission: number;
  sellerEarnings: number;
}

export interface AdminRegistrationPoint {
  month: string;
  count: number;
  buyers: number;
  sellers: number;
}

export interface AdminCategoryDistributionPoint {
  slug: string;
  name: string;
  count: number;
  approvedCount: number;
}

export interface AdminAnalytics {
  users: number;
  sellers: number;
  buyers: number;
  admins: number;
  blockedUsers: number;
  products: number;
  pending: number;
  productCounts: AdminProductCounts;
  orders: number;
  revenue: number;
  platformCommission: number;
  sellerEarnings: number;
  monthlyRevenue: AdminMonthlyRevenuePoint[];
  registrations: AdminRegistrationPoint[];
  categoryDistribution: AdminCategoryDistributionPoint[];
}

export interface AdminAnalyticsParams {
  months?: number;
  limit?: number;
}

function toNumber(value: unknown, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export async function getAdminAnalytics(
  params: AdminAnalyticsParams = {},
): Promise<AdminAnalytics> {
  const months = params.months ?? 12;
  const response = await api.get<ApiEnvelope<AdminAnalytics>>(
    "/admin/analytics",
    {
      query: {
        months,
        limit: params.limit,
      },
    },
  );
  const data = response.data;
  if (!data) {
    throw new ApiError("Could not load admin analytics.", 500);
  }

  const counts = data.productCounts ?? {
    products: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    archived: 0,
  };

  return {
    users: toNumber(data.users),
    sellers: toNumber(data.sellers),
    buyers: toNumber(data.buyers),
    admins: toNumber(data.admins),
    blockedUsers: toNumber(data.blockedUsers),
    products: toNumber(data.products),
    pending: toNumber(data.pending),
    productCounts: {
      products: toNumber(counts.products),
      pending: toNumber(counts.pending),
      approved: toNumber(counts.approved),
      rejected: toNumber(counts.rejected),
      archived: toNumber(counts.archived),
    },
    orders: toNumber(data.orders),
    revenue: toNumber(data.revenue),
    platformCommission: toNumber(data.platformCommission),
    sellerEarnings: toNumber(data.sellerEarnings),
    monthlyRevenue: Array.isArray(data.monthlyRevenue)
      ? data.monthlyRevenue
      : [],
    registrations: Array.isArray(data.registrations)
      ? data.registrations
      : [],
    categoryDistribution: Array.isArray(data.categoryDistribution)
      ? data.categoryDistribution
      : [],
  };
}

export interface AdminUserListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: AdminRole;
  status?: AdminUserStatus;
}

export interface AdminUserListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUserListPage {
  items: AdminUser[];
  meta: AdminUserListMeta;
}

export async function getAdminUsers(
  params: AdminUserListParams = {},
): Promise<AdminUserListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminUser[]>>("/admin/users", {
    query: {
      page,
      limit,
      search: params.search?.trim() || undefined,
      role: params.role,
      status: params.status,
    },
  });
  const items = response.data ?? [];
  const responseMeta = (response.meta ?? {}) as Partial<AdminUserListMeta>;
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

export async function updateAdminUserRole(
  userId: string,
  role: AdminRole,
): Promise<AdminUser> {
  const response = await api.patch<ApiEnvelope<AdminUser>>(
    `/admin/users/${encodeURIComponent(userId)}/role`,
    { role },
  );
  if (!response.data) {
    throw new ApiError("The user role could not be updated.", 500);
  }
  return response.data;
}

export async function blockAdminUser(userId: string): Promise<AdminUser> {
  const response = await api.patch<ApiEnvelope<AdminUser>>(
    `/admin/users/${encodeURIComponent(userId)}/block`,
  );
  if (!response.data) {
    throw new ApiError("The user could not be blocked.", 500);
  }
  return response.data;
}

export async function unblockAdminUser(userId: string): Promise<AdminUser> {
  const response = await api.patch<ApiEnvelope<AdminUser>>(
    `/admin/users/${encodeURIComponent(userId)}/unblock`,
  );
  if (!response.data) {
    throw new ApiError("The user could not be unblocked.", 500);
  }
  return response.data;
}

export type AdminSellerApplicationStatus = "pending" | "approved" | "rejected";

export interface AdminSellerApplication {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  storeDescription: string;
  contactInfo: string | Record<string, string>;
  status: string;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminApplicationListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminSellerApplicationStatus;
}

export interface AdminApplicationListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminApplicationListPage {
  items: AdminSellerApplication[];
  meta: AdminApplicationListMeta;
}

export async function getAdminApplications(
  params: AdminApplicationListParams = {},
): Promise<AdminApplicationListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminSellerApplication[]>>(
    "/seller-applications",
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
  const responseMeta = (response.meta ?? {}) as Partial<AdminApplicationListMeta>;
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

export async function reviewAdminApplication(
  applicationId: string,
  status: Exclude<AdminSellerApplicationStatus, "pending">,
  reviewNote?: string,
): Promise<AdminSellerApplication> {
  const trimmedNote = reviewNote?.trim();
  const response = await api.patch<ApiEnvelope<AdminSellerApplication>>(
    `/seller-applications/${encodeURIComponent(applicationId)}/${
      status === "approved" ? "approve" : "reject"
    }`,
    { reviewNote: trimmedNote || undefined },
  );
  if (!response.data) {
    throw new ApiError("The seller application could not be reviewed.", 500);
  }
  return response.data;
}

export type AdminProductStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived";

export interface AdminProductCreator {
  id: string;
  name: string;
  email: string;
  storeName: string | null;
}

export interface AdminProduct {
  id: string;
  sellerId: string;
  name: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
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
  createdAt: string | null;
  updatedAt: string | null;
  hasProductFile: boolean;
  rejectionReason: string | null;
  reviewedAt: string | null;
  archivedAt: string | null;
  creator?: AdminProductCreator | null;
  reviewedBy?: string | null;
}

export interface AdminProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminProductStatus;
  category?: string;
  sellerId?: string;
}

export interface AdminProductListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminProductListPage {
  items: AdminProduct[];
  meta: AdminProductListMeta;
}

export async function getAdminProducts(
  params: AdminProductListParams = {},
): Promise<AdminProductListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminProduct[]>>(
    "/admin/products",
    {
      query: {
        page,
        limit,
        search: params.search?.trim() || undefined,
        status: params.status,
        category: params.category?.trim() || undefined,
        sellerId: params.sellerId?.trim() || undefined,
      },
    },
  );
  const items = response.data ?? [];
  const responseMeta = (response.meta ?? {}) as Partial<AdminProductListMeta>;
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

export async function approveAdminProduct(
  productId: string,
  options: { isFeatured?: boolean } = {},
): Promise<AdminProduct> {
  const body =
    typeof options.isFeatured === "boolean"
      ? { isFeatured: options.isFeatured }
      : {};
  const response = await api.patch<ApiEnvelope<AdminProduct>>(
    `/admin/products/${encodeURIComponent(productId)}/approve`,
    body,
  );
  if (!response.data) {
    throw new ApiError("The product could not be approved.", 500);
  }
  return response.data;
}

export async function rejectAdminProduct(
  productId: string,
  reason: string,
): Promise<AdminProduct> {
  const trimmedReason = reason.trim();
  if (trimmedReason.length < 3 || trimmedReason.length > 500) {
    throw new ApiError(
      "Rejection reason must be between 3 and 500 characters.",
      400,
    );
  }
  const response = await api.patch<ApiEnvelope<AdminProduct>>(
    `/admin/products/${encodeURIComponent(productId)}/reject`,
    { reason: trimmedReason },
  );
  if (!response.data) {
    throw new ApiError("The product could not be rejected.", 500);
  }
  return response.data;
}

export async function archiveAdminProduct(
  productId: string,
): Promise<AdminProduct> {
  const response = await api.patch<ApiEnvelope<AdminProduct>>(
    `/admin/products/${encodeURIComponent(productId)}/archive`,
  );
  if (!response.data) {
    throw new ApiError("The product could not be archived.", 500);
  }
  return response.data;
}

export async function deleteAdminProduct(
  productId: string,
): Promise<{ deletedProductId: string }> {
  const response = await api.delete<
    ApiEnvelope<{ deletedProductId: string }>
  >(`/admin/products/${encodeURIComponent(productId)}`);
  if (!response.data) {
    throw new ApiError("The product could not be deleted.", 500);
  }
  return response.data;
}

export interface AdminListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function normalizeAdminListMeta(
  rawMeta: unknown,
  fallbackPage: number,
  fallbackLimit: number,
  fallbackTotal: number,
): AdminListMeta {
  const meta = (rawMeta ?? {}) as Partial<AdminListMeta>;
  const total = toNumber(meta.total, fallbackTotal);
  return {
    page: toNumber(meta.page, fallbackPage),
    limit: toNumber(meta.limit, fallbackLimit),
    total,
    totalPages: Math.max(
      1,
      toNumber(meta.totalPages, Math.ceil(total / fallbackLimit)),
    ),
  };
}

export interface AdminOrderBuyer {
  id: string;
  name: string;
  email: string;
}

export interface AdminOrder extends Order {
  buyer: AdminOrderBuyer | null;
}

export interface AdminOrderListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Order["status"];
}

export interface AdminOrderListPage {
  items: AdminOrder[];
  meta: AdminListMeta;
}

export async function getAdminOrders(
  params: AdminOrderListParams = {},
): Promise<AdminOrderListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminOrder[]>>(
    "/admin/orders",
    {
      query: {
        page,
        limit,
        search: params.search?.trim() || undefined,
        status: params.status,
      },
    },
  );
  const items = response.data ?? [];
  return {
    items,
    meta: normalizeAdminListMeta(response.meta, page, limit, items.length),
  };
}

export interface AdminPaymentBuyer {
  id: string;
  name: string;
  email: string;
}

export interface AdminPaymentValidationDetails {
  gateway: string;
  validationId: string | null;
  bankTranId: string | null;
  cardType: string | null;
  cardBrand: string | null;
  cardIssuer: string | null;
  cardIssuerCountry: string | null;
  paidAmount: number;
  currency: string;
  validatedAt: string | null;
}

export interface AdminPayment {
  orderId: string;
  transactionId: string;
  status: string;
  paymentMethod: string;
  amount: number;
  usdAmount?: number;
  exchangeRate?: number | null;
  bdtAmount?: number | null;
  currency: string;
  buyer: AdminPaymentBuyer | null;
  validationDetails: AdminPaymentValidationDetails | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string | null;
}

export interface AdminPaymentListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Order["status"];
}

export interface AdminPaymentListPage {
  items: AdminPayment[];
  meta: AdminListMeta;
}

export async function getAdminPayments(
  params: AdminPaymentListParams = {},
): Promise<AdminPaymentListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminPayment[]>>(
    "/admin/payments",
    {
      query: {
        page,
        limit,
        search: params.search?.trim() || undefined,
        status: params.status,
      },
    },
  );
  const items = response.data ?? [];
  return {
    items,
    meta: normalizeAdminListMeta(response.meta, page, limit, items.length),
  };
}

export interface AdminReviewProduct {
  id: string;
  name: string;
  thumbnail: string | null;
}

export interface AdminReviewReviewer {
  id: string;
  name: string;
  image: string | null;
}

export interface AdminReview {
  id: string;
  productId: string;
  sellerId: string | null;
  buyerId: string;
  rating: number;
  comment: string;
  product: AdminReviewProduct | null;
  reviewer: AdminReviewReviewer;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminReviewListParams {
  page?: number;
  limit?: number;
  search?: string;
  rating?: number;
  productId?: string;
}

export interface AdminReviewListPage {
  items: AdminReview[];
  meta: AdminListMeta;
}

export async function getAdminReviews(
  params: AdminReviewListParams = {},
): Promise<AdminReviewListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const response = await api.get<ApiEnvelope<AdminReview[]>>(
    "/admin/reviews",
    {
      query: {
        page,
        limit,
        search: params.search?.trim() || undefined,
        rating: params.rating,
        productId: params.productId || undefined,
      },
    },
  );
  const items = response.data ?? [];
  return {
    items,
    meta: normalizeAdminListMeta(response.meta, page, limit, items.length),
  };
}

export interface AdminReviewDeleteResult {
  deletedReviewId: string;
  productId: string;
  reason: string;
  moderatedAt: string | null;
  rating: number;
  reviewCount: number;
}

export async function deleteAdminReview(
  reviewId: string,
  reason: string,
): Promise<AdminReviewDeleteResult> {
  const trimmedReason = reason.trim();
  if (trimmedReason.length < 3 || trimmedReason.length > 500) {
    throw new ApiError(
      "Moderation reason must be between 3 and 500 characters.",
      400,
    );
  }
  const response = await api.delete<ApiEnvelope<AdminReviewDeleteResult>>(
    `/admin/reviews/${encodeURIComponent(reviewId)}`,
    { body: { reason: trimmedReason } },
  );
  if (!response.data) {
    throw new ApiError("The review could not be deleted.", 500);
  }
  return response.data;
}
