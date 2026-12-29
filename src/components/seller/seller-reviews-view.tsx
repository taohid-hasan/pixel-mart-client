"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Package,
  RefreshCw,
  SearchX,
  X,
} from "lucide-react";
import { RatingStars } from "@/components/products/rating-stars";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  getSellerProducts,
  getSellerReviews,
  type SellerListMeta,
} from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ProductReview } from "@/lib/marketplace-types";
import type { SellerProduct } from "@/lib/product-types";

const PAGE_SIZE = 12;

const RATING_FILTERS = [
  { value: "all", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewsSkeleton() {
  return (
    <div
      className="flex flex-col gap-4"
      aria-busy="true"
      aria-label="Loading reviews"
    >
      <div className="rounded-xl border bg-background p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-3 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <div className="flex items-start gap-3">
                <Skeleton className="size-12 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-28" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
              <div className="flex items-center gap-2 border-t pt-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SellerReviewsView() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [meta, setMeta] = useState<SellerListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [optionsRefreshKey, setOptionsRefreshKey] = useState(0);

  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);

  const loadOptions = useCallback(async () => {
    setOptionsLoading(true);
    setOptionsError(null);
    try {
      const result = await getSellerProducts({ page: 1, limit: 100 });
      setProducts(result.items);
    } catch (err) {
      setOptionsError(
        err instanceof ApiError
          ? err.message
          : "Could not load products for the filter.",
      );
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadOptions().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadOptions, optionsRefreshKey]);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSellerReviews({
        productId: productFilter === "all" ? undefined : productFilter,
        rating:
          ratingFilter === "all" ? undefined : Number(ratingFilter),
        page,
        limit: PAGE_SIZE,
      });
      setReviews(result.items);
      setMeta(result.meta);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your reviews. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, productFilter, ratingFilter]);

  useEffect(() => {
    let cancelled = false;
    void loadReviews().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadReviews, refreshKey]);

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const hasFilters = productFilter !== "all" || ratingFilter !== "all";

  function clearFilters() {
    setProductFilter("all");
    setRatingFilter("all");
    setPage(1);
  }

  function resolveReviewProduct(review: ProductReview) {
    const product = review.product as
      | ProductReview["product"]
      | null
      | undefined;
    const fallback = productMap.get(review.productId);
    return {
      name: product?.name || fallback?.name || "Product",
      thumbnail: product?.thumbnail || fallback?.thumbnail || null,
    };
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Reviews</h2>
        <p className="text-muted-foreground">
          See what buyers say about your products. Filter reviews by product or
          star rating.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select
          value={productFilter}
          onValueChange={(value) => {
            setProductFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
          disabled={optionsLoading}
        >
          <SelectTrigger
            className="w-full sm:w-64"
            aria-label="Filter reviews by product"
          >
            <SelectValue
              placeholder={
                optionsLoading ? "Loading products..." : "All products"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All products</SelectItem>
            {products.map((product) => (
              <SelectItem key={product.id} value={product.id}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={ratingFilter}
          onValueChange={(value) => {
            setRatingFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-44"
            aria-label="Filter reviews by rating"
          >
            <SelectValue placeholder="All ratings" />
          </SelectTrigger>
          <SelectContent>
            {RATING_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>

      {optionsError ? (
        <Alert>
          <AlertTitle>Product filter unavailable</AlertTitle>
          <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{optionsError}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => setOptionsRefreshKey((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Retry products
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {loading ? (
        <ReviewsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load reviews</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : reviews.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <MessageSquare aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters ? "No matching reviews" : "No reviews yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No reviews match the selected product and rating. Try changing or clearing your filters."
                : "When buyers review your products, their ratings and comments will appear here."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/dashboard/seller/products" />}
              >
                Manage products
              </Button>
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h3>Customer reviews</h3>
            <Badge variant="secondary">{meta.total}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => {
              const product = resolveReviewProduct(review);
              const trimmedComment = review.comment?.trim();
              const reviewer = review.reviewer as
                | ProductReview["reviewer"]
                | null
                | undefined;
              const reviewerName =
                reviewer?.name?.trim() || "Anonymous buyer";
              const reviewerImage = reviewer?.image || null;
              const updatedDiffers =
                review.updatedAt &&
                review.createdAt &&
                review.updatedAt !== review.createdAt;
              return (
                <Card key={review.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">
                        {product.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Package className="size-5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <CardTitle>
                          <Link
                            href={`/products/${review.productId}`}
                            className="line-clamp-2 hover:underline"
                          >
                            {product.name}
                          </Link>
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-2">
                          <RatingStars rating={review.rating} />
                          <span className="text-xs text-muted-foreground">
                            Rated {review.rating}/5
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    {trimmedComment ? (
                      <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                        &ldquo;{trimmedComment}&rdquo;
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        No written comment.
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar size="sm">
                          {reviewerImage ? (
                            <AvatarImage
                              src={reviewerImage}
                              alt={reviewerName}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(reviewerName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium">
                            {reviewerName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(review.createdAt)}
                            {updatedDiffers
                              ? ` · Updated ${formatDate(review.updatedAt)}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {reviews.length} of {meta.total} review
              {meta.total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
