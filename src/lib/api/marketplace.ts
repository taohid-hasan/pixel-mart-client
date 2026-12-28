import type {
  CartState,
  CheckoutInitInput,
  CheckoutSession,
  FeaturedSeller,
  Order,
  ProductReview,
  PublicCategory,
  PublicProduct,
  PublicProductListMeta,
  PublicProductSort,
} from "@/lib/marketplace-types";
import type { ApiEnvelope } from "@/lib/product-types";
import { api, ApiError } from "./client";

export interface BrowsePublicProductsParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  fileType?: string;
  sort?: PublicProductSort;
  page?: number;
  limit?: number;
}

export interface PublicProductPage {
  items: PublicProduct[];
  meta: PublicProductListMeta;
}

async function fetchPublicList<T>(path: string, limit: number) {
  const response = await api.get<ApiEnvelope<T[]>>(path, {
    query: { limit },
  });
  return response.data ?? [];
}

function unwrapList<T>(payload: unknown, label: string): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }
  throw new ApiError(`Unexpected ${label} response from the server.`, 502);
}

export async function browsePublicProducts(
  params: BrowsePublicProductsParams = {},
): Promise<PublicProductPage> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 12;
  const response = await api.get<ApiEnvelope<PublicProduct[]>>("/products", {
    query: {
      q: params.q?.trim() || undefined,
      category: params.category || undefined,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      rating: params.rating,
      fileType: params.fileType || undefined,
      sort: params.sort ?? "newest",
      page,
      limit,
    },
  });
  const items = unwrapList<PublicProduct>(response, "products");
  const responseMeta = (response.meta ?? {}) as Partial<PublicProductListMeta>;

  return {
    items,
    meta: {
      page: responseMeta.page ?? page,
      limit: responseMeta.limit ?? limit,
      total: responseMeta.total ?? items.length,
      totalPages:
        responseMeta.totalPages ??
        Math.ceil((responseMeta.total ?? items.length) / limit),
    },
  };
}

export async function getActiveCategories() {
  const response = await api.get<ApiEnvelope<PublicCategory[]>>("/categories");
  return unwrapList<PublicCategory>(response, "categories");
}

export async function getPublicProduct(id: string): Promise<PublicProduct> {
  const response = await api.get<ApiEnvelope<PublicProduct>>(
    `/products/${encodeURIComponent(id)}`,
  );
  if (!response.data) {
    throw new ApiError("Product not found.", 404);
  }
  return response.data;
}

export async function getProductReviews(
  productId: string,
  limit = 24,
): Promise<ProductReview[]> {
  const reviews = await fetchPublicList<ProductReview>(
    "/reviews/latest",
    limit,
  );
  return reviews.filter((review) => review.productId === productId);
}

function normalizeCartState(state: CartState | null | undefined): CartState {
  if (!state) {
    throw new ApiError("Could not load your cart.", 500);
  }
  const items = Array.isArray(state.items) ? state.items : [];
  const summary = state.summary ?? {
    itemCount: items.length,
    subtotal: 0,
    discount: 0,
    finalAmount: 0,
  };
  return { items, summary };
}

export async function addToCart(productId: string): Promise<CartState> {
  const response = await api.post<ApiEnvelope<CartState>>("/cart", {
    productId,
  });
  return normalizeCartState(response.data);
}

export async function getCart(): Promise<CartState> {
  const response = await api.get<ApiEnvelope<CartState>>("/cart");
  return normalizeCartState(response.data);
}

export async function removeCartItem(productId: string): Promise<CartState> {
  const response = await api.delete<ApiEnvelope<CartState>>(
    `/cart/${encodeURIComponent(productId)}`,
  );
  return normalizeCartState(response.data);
}

export async function clearCart(): Promise<CartState> {
  const response = await api.delete<ApiEnvelope<CartState>>("/cart");
  return normalizeCartState(response.data);
}

export async function initCheckout(
  input: CheckoutInitInput = {},
): Promise<CheckoutSession> {
  const phone = input.phone?.trim();
  const response = await api.post<ApiEnvelope<CheckoutSession>>(
    "/orders/init",
    phone ? { phone } : {},
  );
  const session = response.data;
  if (!session || typeof session.gatewayUrl !== "string" || !session.gatewayUrl) {
    throw new ApiError("The payment gateway did not return a redirect URL.", 502);
  }
  return session;
}

export async function getOrder(orderId: string): Promise<Order> {
  const response = await api.get<ApiEnvelope<Order>>(
    `/orders/${encodeURIComponent(orderId)}`,
  );
  if (!response.data) {
    throw new ApiError("Order not found.", 404);
  }
  return response.data;
}

export function getFeaturedProducts(limit = 6) {
  return fetchPublicList<PublicProduct>("/products/featured", limit);
}

export function getTrendingProducts(limit = 6) {
  return fetchPublicList<PublicProduct>("/products/trending", limit);
}

export function getRecentProducts(limit = 8) {
  return fetchPublicList<PublicProduct>("/products/recent", limit);
}

export function getFeaturedSellers(limit = 4) {
  return fetchPublicList<FeaturedSeller>("/sellers/featured", limit);
}

export function getLatestReviews(limit = 6) {
  return fetchPublicList<ProductReview>("/reviews/latest", limit);
}
