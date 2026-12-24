"use client";

import Link from "next/link";
import { ArrowUpRight, Star, Store } from "lucide-react";
import { SectionEmpty, SectionError } from "@/components/home/section-feedback";
import { HoverLift } from "@/components/motion/hover-lift";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicList } from "@/hooks/use-public-list";
import { getFeaturedSellers } from "@/lib/api";
import type { FeaturedSeller } from "@/lib/marketplace-types";

const FEATURED_CREATOR_LIMIT = 4;
const loadFeaturedSellers = () => getFeaturedSellers(FEATURED_CREATOR_LIMIT);

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatCompact(value: number) {
  return Number.isFinite(value) ? compactNumber.format(value) : "0";
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function CreatorCard({ seller }: { seller: FeaturedSeller }) {
  const displayName = seller.storeName || seller.name || "PixelMart creator";
  const subtitle =
    seller.name && seller.name !== displayName
      ? seller.name
      : "Independent creator";
  const description =
    seller.storeDescription ||
    seller.bio ||
    "Independent creator sharing digital assets on PixelMart.";
  const rating = Number.isFinite(seller.averageRating)
    ? seller.averageRating
    : 0;

  return (
    <HoverLift>
      <Card className="h-full gap-0 py-0 transition-shadow duration-200 hover:shadow-md">
        <CardContent className="flex h-full flex-col gap-4 p-5">
          <div className="flex items-start gap-3">
            <Avatar size="lg" className="size-12 shrink-0">
              {seller.image ? (
                <AvatarImage src={seller.image} alt={displayName} />
              ) : null}
              <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
            </Avatar>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="truncate" title={displayName}>
              {displayName}
            </h3>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {description}
        </p>

        <div className="grid grid-cols-3 gap-2 rounded-lg border bg-muted/30 p-3 text-center">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">
              {seller.approvedProductsCount}
            </span>
            <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Products
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">
              {formatCompact(seller.totalSales)}
            </span>
            <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Sales
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center justify-center gap-1 text-sm font-semibold">
              {rating > 0 ? (
                <>
                  <Star
                    className="size-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  {rating.toFixed(1)}
                </>
              ) : (
                "New"
              )}
            </span>
            <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Rating
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="mt-auto w-full"
          render={<Link href={`/sellers/${seller.id}`} />}
        >
          View store
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </CardContent>
      </Card>
    </HoverLift>
  );
}

function CreatorCardSkeleton() {
  return (
    <Card className="h-full gap-0 py-0">
      <CardContent className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2 pt-0.5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-[66px] w-full rounded-lg" />
        <Skeleton className="mt-auto h-7 w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

export function FeaturedCreatorsSection() {
  const { data: sellers, loading, error, retry } = usePublicList(
    loadFeaturedSellers,
    "We could not load featured creators. Please try again.",
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 flex flex-col gap-1">
        <h2>Featured creators</h2>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Meet the independent shops and makers behind the assets buyers love.
        </p>
      </div>

      {error ? (
        <SectionError
          title="Could not load featured creators"
          message={error}
          onRetry={retry}
        />
      ) : loading ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          aria-busy="true"
          aria-label="Loading featured creators"
        >
          {Array.from({ length: FEATURED_CREATOR_LIMIT }).map((_, index) => (
            <CreatorCardSkeleton key={index} />
          ))}
        </div>
      ) : sellers.length === 0 ? (
        <SectionEmpty
          icon={Store}
          title="No featured creators yet"
          description="Featured creators will appear here once they publish approved products."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sellers.map((seller) => (
            <CreatorCard key={seller.id} seller={seller} />
          ))}
        </div>
      )}
    </section>
  );
}
