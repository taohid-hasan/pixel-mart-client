"use client";

import { useCallback } from "react";
import { BadgeCheck, MessageSquare } from "lucide-react";
import { SectionEmpty, SectionError } from "@/components/home/section-feedback";
import { HoverLift } from "@/components/motion/hover-lift";
import { RatingStars } from "@/components/products/rating-stars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicList } from "@/hooks/use-public-list";
import { getProductReviews } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ProductReview } from "@/lib/marketplace-types";

const REVIEW_PREVIEW_LIMIT = 3;

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewCard({ review }: { review: ProductReview }) {
  const reviewerName = review.reviewer?.name || "Anonymous";
  const rating = Number.isFinite(review.rating) ? review.rating : 0;
  const comment =
    review.comment?.trim() || `Rated this product ${rating.toFixed(1)} out of 5.`;

  return (
    <HoverLift>
      <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
        <CardContent className="flex h-full flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <RatingStars rating={rating} />
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatDate(review.createdAt)}
            </span>
          </div>

          <p className="line-clamp-4 min-h-20 text-sm leading-5 text-muted-foreground">
            &ldquo;{comment}&rdquo;
          </p>

          <div className="mt-auto flex flex-col gap-3">
            <Separator />
            <div className="flex min-w-0 items-center gap-2">
              <Avatar size="sm">
                {review.reviewer?.image ? (
                  <AvatarImage src={review.reviewer.image} alt={reviewerName} />
                ) : null}
                <AvatarFallback>{getInitials(reviewerName)}</AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {reviewerName}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <BadgeCheck
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  Verified buyer
                </span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </HoverLift>
  );
}

function ReviewCardSkeleton() {
  return (
    <Card className="h-full gap-0 py-0">
      <CardContent className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <Skeleton className="h-px w-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ProductReviewsProps {
  productId: string;
  rating: number;
  reviewCount: number;
}

export function ProductReviews({
  productId,
  rating,
  reviewCount,
}: ProductReviewsProps) {
  const loadReviews = useCallback(
    () => getProductReviews(productId),
    [productId],
  );
  const {
    data: reviews,
    loading,
    error,
    retry,
  } = usePublicList(
    loadReviews,
    "We could not load reviews for this product. Please try again.",
  );

  const safeRating = Number.isFinite(rating) ? rating : 0;

  return (
    <section
      id="product-reviews"
      aria-labelledby="product-reviews-heading"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="product-reviews-heading">Verified reviews</h2>
          <Badge variant="secondary" className="gap-1">
            <BadgeCheck aria-hidden="true" />
            Verified buyers
          </Badge>
        </div>
        {reviewCount > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <RatingStars rating={safeRating} />
            <span>
              {safeRating.toFixed(1)} out of 5 · {reviewCount}{" "}
              {reviewCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Feedback from verified buyers of this product.
          </p>
        )}
      </div>

      {error ? (
        <SectionError
          title="Could not load reviews"
          message={error}
          onRetry={retry}
        />
      ) : loading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading product reviews"
        >
          {Array.from({ length: REVIEW_PREVIEW_LIMIT }).map((_, index) => (
            <ReviewCardSkeleton key={index} />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <SectionEmpty
          icon={MessageSquare}
          title="No reviews yet"
          description="No verified reviews for this product yet. Check back after buyers share their feedback."
        />
      ) : (
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </section>
  );
}
