"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  ApiError,
  deleteAdminReview,
  getAdminProducts,
  getAdminReviews,
  type AdminListMeta,
  type AdminProduct,
  type AdminReview,
} from "@/lib/api";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

const RATING_FILTERS = [
  { value: "all", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

function getInitials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewsSkeleton() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2"
      aria-busy="true"
      aria-label="Loading reviews"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Skeleton className="size-12 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-44 max-w-full" />
                <Skeleton className="h-3.5 w-28" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="flex items-center justify-between gap-3 border-t pt-3">
              <div className="flex items-center gap-2">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-7 w-20 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [meta, setMeta] = useState<AdminListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [optionsRefreshKey, setOptionsRefreshKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadProductOptions = useCallback(async () => {
    setOptionsLoading(true);
    setOptionsError(null);
    try {
      const result = await getAdminProducts({ page: 1, limit: 100 });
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
    void loadProductOptions().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadProductOptions, optionsRefreshKey]);

  const loadReviews = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminReviews({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        rating:
          ratingFilter === "all" ? undefined : Number(ratingFilter),
        productId:
          productFilter === "all" ? undefined : productFilter,
      });
      if (requestId !== requestIdRef.current) return;

      if (
        result.items.length === 0 &&
        page > 1 &&
        result.meta.totalPages < page
      ) {
        setPage(result.meta.totalPages);
        return;
      }

      setReviews(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load reviews. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, ratingFilter, productFilter]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews, refreshKey]);

  const hasFilters =
    searchInput.trim() !== "" ||
    debouncedSearch !== "" ||
    ratingFilter !== "all" ||
    productFilter !== "all";

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setRatingFilter("all");
    setProductFilter("all");
    setPage(1);
  }

  function openDelete(review: AdminReview) {
    setDeleteTarget(review);
    setDeleteReason("");
    setDeleteError(null);
  }

  function closeDelete() {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteReason("");
    setDeleteError(null);
  }

  async function handleDeleteSubmit() {
    const target = deleteTarget;
    if (!target || deleting) return;
    const trimmedReason = deleteReason.trim();
    if (trimmedReason.length < 3) {
      setDeleteError(
        "Please enter a moderation reason of at least 3 characters.",
      );
      return;
    }
    if (trimmedReason.length > 500) {
      setDeleteError("Moderation reason must not exceed 500 characters.");
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminReview(target.id, trimmedReason);
      setDeleteTarget(null);
      setDeleteReason("");
      toast.add({
        title: "Review deleted",
        description:
          "The review was removed and the product rating was recalculated.",
        type: "success",
      });
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Reviews</h2>
        <p className="text-muted-foreground">
          Moderate product reviews across PixelMart. Search comments and
          filter by product or rating.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-56 sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setPage(1);
            }}
            placeholder="Search review comments"
            aria-label="Search reviews by comment"
            className="pl-8"
          />
        </div>

        <Select
          value={productFilter}
          onValueChange={(value) => {
            setProductFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
          disabled={optionsLoading}
        >
          <SelectTrigger
            className="w-full sm:w-52"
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
            className="w-full sm:w-36"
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
            onClick={clearFilters}
            className="self-start sm:self-auto"
          >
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
                ? "No reviews match your search, product, and rating filters. Try changing or clearing them."
                : "When buyers review products, their ratings and comments will appear here for moderation."}
            </EmptyDescription>
          </EmptyHeader>
          {hasFilters ? (
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h3>All reviews</h3>
            <Badge variant="secondary">{meta.total.toLocaleString()}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => {
              const productName =
                review.product?.name?.trim() || "Product no longer available";
              const thumbnail = review.product?.thumbnail || null;
              const reviewerName =
                review.reviewer?.name?.trim() || "Anonymous buyer";
              const reviewerImage = review.reviewer?.image || null;
              const trimmedComment = review.comment?.trim() || "";
              const updatedDiffers =
                review.updatedAt &&
                review.createdAt &&
                review.updatedAt !== review.createdAt;
              return (
                <Card key={review.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">
                        {thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbnail}
                            alt={productName}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Package className="size-5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <CardTitle>
                          <h3 className="line-clamp-2 break-words">
                            {productName}
                          </h3>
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
                              ? ` · Edited ${formatDate(review.updatedAt)}`
                              : ""}
                          </span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => openDelete(review)}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {reviews.length} of {meta.total.toLocaleString()} review
              {meta.total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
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
                type="button"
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

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) closeDelete();
        }}
      >
        <DialogContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleDeleteSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>Delete review?</DialogTitle>
              <DialogDescription>
                {deleteTarget
                  ? `Remove this ${deleteTarget.rating}-star review for "${
                      deleteTarget.product?.name || "this product"
                    }"? The product rating will be recalculated and a moderation reason is required.`
                  : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2">
              <Label htmlFor="review-moderation-reason">
                Moderation reason
              </Label>
              <Textarea
                id="review-moderation-reason"
                value={deleteReason}
                onChange={(event) => {
                  setDeleteReason(event.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                maxLength={500}
                rows={4}
                placeholder="Explain why this review is being removed (3–500 characters)..."
                disabled={deleting}
                aria-invalid={Boolean(deleteError)}
                aria-describedby="review-moderation-reason-help"
              />
              <div
                id="review-moderation-reason-help"
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span>Required · 3–500 characters</span>
                <span>{deleteReason.trim().length}/500</span>
              </div>
            </div>

            {deleteError ? (
              <Alert variant="destructive">
                <AlertDescription>{deleteError}</AlertDescription>
              </Alert>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={closeDelete}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={deleting}>
                {deleting ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <Trash2 aria-hidden="true" />
                )}
                {deleting ? "Deleting..." : "Delete review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
