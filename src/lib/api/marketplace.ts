import type {
  FeaturedSeller,
  ProductReview,
  PublicProduct,
} from "@/lib/marketplace-types";
import type { ApiEnvelope } from "@/lib/product-types";
import { api } from "./client";

async function fetchPublicList<T>(path: string, limit: number) {
  const response = await api.get<ApiEnvelope<T[]>>(path, {
    query: { limit },
  });
  return response.data ?? [];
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
