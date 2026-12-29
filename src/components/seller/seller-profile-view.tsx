"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Package,
  RefreshCw,
  Star,
} from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { ProfileView } from "@/components/profile/profile-view";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  getPublicSellerProfile,
} from "@/lib/api";
import type {
  FeaturedSeller,
  PublicProduct,
} from "@/lib/marketplace-types";

function getInitials(name?: string | null) {
  if (!name) return "PM";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function PublicListingsSkeleton() {
  return (
    <div
      className="flex flex-col gap-4"
      aria-busy="true"
      aria-label="Loading public listings"
    >
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full max-w-md" />
            </div>
            <Skeleton className="h-8 w-32 shrink-0" />
          </div>
        </CardHeader>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-full gap-0 overflow-hidden py-0">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="flex flex-col gap-3 p-4">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex items-center justify-between border-t pt-3">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-12" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SellerProfileView() {
  const { user } = useAuth();
  const userId = user?.id ?? "";

  const [seller, setSeller] = useState<FeaturedSeller | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadPublicProfile = useCallback(async () => {
    if (!userId) {
      setSeller(null);
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await getPublicSellerProfile(userId);
      setSeller(result.seller);
      setProducts(result.products);
    } catch (err) {
      setSeller(null);
      setProducts([]);
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your public listings. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    void loadPublicProfile().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadPublicProfile, refreshKey]);

  const displayName = seller?.storeName || seller?.name || "Your store";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <ProfileView embedded />

      <section
        className="flex flex-col gap-4"
        aria-labelledby="public-listings-heading"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="public-listings-heading" className="text-2xl">
              Public listings
            </h2>
            <p className="text-muted-foreground">
              This is what buyers see on your public seller storefront.
            </p>
          </div>
          {seller && seller.id ? (
            <Button
              variant="outline"
              render={<Link href={`/sellers/${seller.id}`} />}
            >
              View public store
              <ArrowUpRight aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        {loading ? (
          <PublicListingsSkeleton />
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load public listings</AlertTitle>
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
        ) : seller ? (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar size="lg" className="shrink-0">
                      {seller.image ? (
                        <AvatarImage
                          src={seller.image}
                          alt={displayName}
                        />
                      ) : null}
                      <AvatarFallback>
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col gap-1">
                      <CardTitle>
                        <h3 className="text-xl break-words">
                          {displayName}
                        </h3>
                      </CardTitle>
                      <CardDescription className="break-words">
                        {seller.storeDescription ||
                          seller.bio ||
                          "No store description yet. Update your profile to tell buyers about your store."}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span>
                      <strong className="font-semibold text-foreground">
                        {seller.approvedProductsCount}
                      </strong>{" "}
                      listings
                    </span>
                    <span>
                      <strong className="font-semibold text-foreground">
                        {seller.totalSales}
                      </strong>{" "}
                      sales
                    </span>
                    <span className="flex items-center gap-1">
                      <Star
                        className="size-3.5 fill-rating text-rating"
                        aria-hidden="true"
                      />
                      <strong className="font-semibold text-foreground">
                        {seller.averageRating > 0
                          ? seller.averageRating.toFixed(1)
                          : "—"}
                      </strong>{" "}
                      avg rating
                    </span>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {products.length === 0 ? (
              <Empty className="border border-dashed bg-background py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Package aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No public listings yet</EmptyTitle>
                  <EmptyDescription>
                    Only approved products appear on your public storefront.
                    Add a product or check your product approval status.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/dashboard/seller/products" />}
                  >
                    Manage products
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </>
        ) : (
          <Empty className="border border-dashed bg-background py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Package aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Public storefront unavailable</EmptyTitle>
              <EmptyDescription>
                Your seller profile could not be found. Make sure your seller
                account is active.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>
    </div>
  );
}
