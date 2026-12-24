"use client";

import Link from "next/link";
import { ArrowUpRight, MessageSquare, Star } from "lucide-react";
import { SectionEmpty, SectionError } from "@/components/home/section-feedback";
import { HoverLift } from "@/components/motion/hover-lift";
import { RatingStars } from "@/components/products/rating-stars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicList } from "@/hooks/use-public-list";
import { getLatestReviews } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ProductReview } from "@/lib/marketplace-types";

const LATEST_REVIEW_LIMIT = 6;
const loadLatestReviews = () => getLatestReviews(LATEST_REVIEW_LIMIT);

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
    review.comment?.trim() ||
    `Rated this product ${rating.toFixed(1)} out of 5.`;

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

        <div className="mt-auto flex flex-col gap-4">
          <Separator />

          <Link
            href={`/products/${review.product.id}`}
            className="group flex items-center gap-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
              {review.product.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={review.product.thumbnail}
                  alt={review.product.name}
                  loading="lazy"
                  className="size-full object-cover"
                />
              ) : (
                <Star
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Reviewed product
              </span>
              <span className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                {review.product.name}
              </span>
            </span>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>

          <div className="flex min-w-0 items-center gap-2">
            <Avatar size="sm">
              {review.reviewer?.image ? (
                <AvatarImage src={review.reviewer.image} alt={reviewerName} />
              ) : null}
              <AvatarFallback>{getInitials(reviewerName)}</AvatarFallback>
            </Avatar>
            <span className="truncate text-xs font-medium text-muted-foreground">
              {reviewerName}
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
        <div className="mt-auto flex flex-col gap-4">
          <Skeleton className="h-px w-full" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function LatestReviewsSection() {
  const { data: reviews, loading, error, retry } = usePublicList(
    loadLatestReviews,
    "We could not load the latest reviews. Please try again.",
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 flex flex-col gap-1">
        <h2>Latest reviews</h2>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Real feedback from buyers who picked up products from PixelMart
          creators.
        </p>
      </div>

      {error ? (
        <SectionError
          title="Could not load latest reviews"
          message={error}
          onRetry={retry}
        />
      ) : loading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading latest reviews"
        >
          {Array.from({ length: LATEST_REVIEW_LIMIT }).map((_, index) => (
            <ReviewCardSkeleton key={index} />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <SectionEmpty
          icon={MessageSquare}
          title="No reviews yet"
          description="Buyer reviews will appear here once products have been purchased and rated."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </section>
  );
}
