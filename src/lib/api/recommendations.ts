import type { PublicProduct } from "@/lib/marketplace-types";
import type { ApiEnvelope } from "@/lib/product-types";
import { api, ApiError } from "./client";

export interface RecommendationProduct extends PublicProduct {
  reason: string;
}

export interface RecommendationMeta {
  query: string;
  total: number;
  candidateCount: number;
}

export interface RecommendationResult {
  items: RecommendationProduct[];
  meta: RecommendationMeta;
}

const DEFAULT_REASON = "Matches your search criteria.";

function toNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Ask the AI recommendation endpoint for up to 4 approved products matching a query.
 */
export async function getRecommendations(
  query: string,
): Promise<RecommendationResult> {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 2 || trimmedQuery.length > 500) {
    throw new ApiError(
      "Query must be between 2 and 500 characters.",
      400,
    );
  }

  const response = await api.post<ApiEnvelope<RecommendationProduct[]>>(
    "/recommendations",
    { query: trimmedQuery },
  );

  const items = (response.data ?? []).map((item) => ({
    ...item,
    reason:
      typeof item.reason === "string" && item.reason.trim()
        ? item.reason.trim()
        : DEFAULT_REASON,
  }));
  const rawMeta = (response.meta ?? {}) as Partial<RecommendationMeta>;

  return {
    items,
    meta: {
      query:
        typeof rawMeta.query === "string" && rawMeta.query.trim()
          ? rawMeta.query
          : trimmedQuery,
      total: toNumber(rawMeta.total, items.length),
      candidateCount: toNumber(rawMeta.candidateCount, 0),
    },
  };
}
