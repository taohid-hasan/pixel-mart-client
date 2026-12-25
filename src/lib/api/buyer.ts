import type {
  Order,
  OrderStatus,
  ProductReview,
} from "@/lib/marketplace-types";
import type { ApiEnvelope } from "@/lib/product-types";
import { api, ApiError } from "./client";

export interface OrderListParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface OrderListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrderListPage {
  items: Order[];
  meta: OrderListMeta;
}

export async function getOrders(
  params: OrderListParams = {},
): Promise<OrderListPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const response = await api.get<ApiEnvelope<Order[]>>("/orders", {
    query: {
      status: params.status,
      page,
      limit,
    },
  });
  const items = response.data ?? [];
  const responseMeta = (response.meta ?? {}) as Partial<OrderListMeta>;
  const total = responseMeta.total ?? items.length;
  return {
    items,
    meta: {
      page: responseMeta.page ?? page,
      limit: responseMeta.limit ?? limit,
      total,
      totalPages: Math.max(
        1,
        responseMeta.totalPages ?? Math.ceil(total / limit),
      ),
    },
  };
}

export interface ProductDownload {
  orderId: string;
  productId: string;
  name: string;
  fileType: string;
  fileSize: number;
  downloadUrl: string;
  expiresInSeconds: number;
  lastDownloadedAt: string | null;
}

export async function downloadPurchasedProduct(
  orderId: string,
  productId: string,
): Promise<ProductDownload> {
  const response = await api.get<ApiEnvelope<ProductDownload>>(
    `/orders/${encodeURIComponent(orderId)}/download/${encodeURIComponent(productId)}`,
  );
  if (!response.data?.downloadUrl) {
    throw new ApiError("The download link could not be generated.", 500);
  }
  return response.data;
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewInput {
  rating?: number;
  comment?: string;
}

export async function createReview(
  input: CreateReviewInput,
): Promise<ProductReview> {
  const response = await api.post<ApiEnvelope<ProductReview>>("/reviews", {
    productId: input.productId,
    rating: input.rating,
    comment: input.comment ?? "",
  });
  if (!response.data) {
    throw new ApiError("The review could not be created.", 500);
  }
  return response.data;
}

export async function updateReview(
  reviewId: string,
  input: UpdateReviewInput,
): Promise<ProductReview> {
  const response = await api.patch<ApiEnvelope<ProductReview>>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    input,
  );
  if (!response.data) {
    throw new ApiError("The review could not be updated.", 500);
  }
  return response.data;
}

export interface DeleteReviewResult {
  deletedReviewId: string;
  productId: string;
  rating: number;
  reviewCount: number;
}

export async function deleteReview(
  reviewId: string,
): Promise<DeleteReviewResult> {
  const response = await api.delete<ApiEnvelope<DeleteReviewResult>>(
    `/reviews/${encodeURIComponent(reviewId)}`,
  );
  return (
    response.data ?? {
      deletedReviewId: reviewId,
      productId: "",
      rating: 0,
      reviewCount: 0,
    }
  );
}

export async function getReviewsForProduct(
  productId: string,
  limit = 50,
): Promise<ProductReview[]> {
  const response = await api.get<ApiEnvelope<ProductReview[]>>(
    `/reviews/product/${encodeURIComponent(productId)}`,
    { query: { page: 1, limit } },
  );
  return response.data ?? [];
}

/**
 * Fetch the buyer's own reviews for the products they purchased.
 * The public API has no dedicated "my reviews" endpoint, so product reviews
 * are loaded for the buyer's purchased products and filtered by buyer ID.
 */
export async function getMyReviews(
  userId: string,
  productIds: string[],
): Promise<ProductReview[]> {
  if (!userId || productIds.length === 0) return [];

  const results = await Promise.all(
    productIds.map(async (productId) => {
      try {
        return await getReviewsForProduct(productId, 50);
      } catch (err: unknown) {
        if (
          err instanceof ApiError &&
          (err.status === 404 || err.status === 400)
        ) {
          return [];
        }
        throw err;
      }
    }),
  );

  const reviewsById = new Map<string, ProductReview>();
  for (const review of results.flat()) {
    if (review.buyerId === userId) {
      reviewsById.set(review.id, review);
    }
  }

  return Array.from(reviewsById.values()).sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}
