"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Package,
  PackageX,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatDate } from "@/lib/format";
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

function SellerBreadcrumb({ seller }: { seller: FeaturedSeller | null }) {
  const label = seller?.storeName || seller?.name || "Seller";
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/explore" />}>
            Explore
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="line-clamp-1 max-w-48 sm:max-w-xs">
            {label}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function SellerSkeletonCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <Card key={index} className="h-full gap-0 overflow-hidden py-0">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-4">
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex items-center gap-2">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
            <div className="flex items-center justify-between border-t pt-3">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-12" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function PublicSellerSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
      aria-label="Loading seller profile"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-28" />
      </div>

      <Card className="mt-6">
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="size-14 shrink-0 rounded-full" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-7 w-52" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
            <Skeleton className="h-8 w-36" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-3/4 max-w-xl" />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-col gap-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64" />
        <SellerSkeletonCards />
      </div>
    </div>
  );
}

export function PublicSellerView({ sellerId }: { sellerId: string }) {
  const [seller, setSeller] = useState<FeaturedSeller | null>(null);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sellerId) {
      setSeller(null);
      setProducts([]);
      setLoading(false);
      setNotFound(true);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    getPublicSellerProfile(sellerId)
      .then((result) => {
        if (cancelled) return;
        setSeller(result.seller);
        setProducts(result.products);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSeller(null);
        setProducts([]);
        if (
          err instanceof ApiError &&
          (err.status === 404 || err.status === 400)
        ) {
          setNotFound(true);
          setError(null);
          return;
        }
        setError(
          err instanceof ApiError
            ? err.message
            : "We could not load this seller. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, sellerId]);

  if (loading) {
    return <PublicSellerSkeleton />;
  }

  if (notFound) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <SellerBreadcrumb seller={null} />
        <Empty className="mt-6 border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageX aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Seller not found</EmptyTitle>
            <EmptyDescription>
              This seller may be unavailable or the link may be incorrect.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/explore" />}
            >
              <ArrowLeft aria-hidden="true" />
              Browse products
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <SellerBreadcrumb seller={null} />
        <Alert variant="destructive" className="mt-6">
          <AlertTitle>Could not load seller</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error ?? "Seller profile could not be loaded."}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const displayName = seller.storeName || seller.name || "PixelMart seller";
  const description =
    seller.storeDescription?.trim() || seller.bio?.trim() || "";
  const extraBio =
    seller.storeDescription &&
    seller.bio &&
    seller.bio.trim() &&
    seller.bio.trim() !== seller.storeDescription.trim()
      ? seller.bio.trim()
      : "";

  const stats = [
    {
      icon: Package,
      label: "Approved listings",
      value: (
        seller.approvedProductsCount ?? products.length
      ).toLocaleString(),
    },
    {
      icon: ShoppingBag,
      label: "Total sales",
      value: seller.totalSales.toLocaleString(),
    },
    {
      icon: Star,
      label: "Average rating",
      value:
        seller.averageRating > 0
          ? `${seller.averageRating.toFixed(1)} / 5`
          : "No ratings",
    },
    {
      icon: Calendar,
      label: "Joined",
      value: formatDate(seller.joinedAt),
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <SellerBreadcrumb seller={seller} />

      <Card>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar size="lg" className="shrink-0">
                {seller.image ? (
                  <AvatarImage src={seller.image} alt={displayName} />
                ) : null}
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    <Store aria-hidden="true" />
                    Seller
                  </Badge>
                  {seller.joinedAt ? (
                    <span className="text-xs text-muted-foreground">
                      Joined {formatDate(seller.joinedAt)}
                    </span>
                  ) : null}
                </div>
                <h1 className="text-2xl leading-tight break-words sm:text-3xl">
                  {displayName}
                </h1>
                {seller.name ? (
                  <p className="text-sm text-muted-foreground">
                    {seller.name}
                  </p>
                ) : null}
              </div>
            </div>
            <Button
              variant="outline"
              className="w-fit shrink-0"
              render={<Link href="/explore" />}
            >
              <ArrowLeft aria-hidden="true" />
              Browse products
            </Button>
          </div>

          {description || extraBio ? (
            <div className="flex flex-col gap-2">
              {description ? (
                <p className="max-w-3xl text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                  {description}
                </p>
              ) : null}
              {extraBio ? (
                <p className="max-w-3xl text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                  {extraBio}
                </p>
              ) : null}
            </div>
          ) : null}

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-xs text-muted-foreground">
                      {stat.label}
                    </dt>
                    <dd className="truncate text-sm font-semibold">
                      {stat.value}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </CardContent>
      </Card>

      <section
        className="flex flex-col gap-4"
        aria-labelledby="seller-products-heading"
      >
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="seller-products-heading" className="text-2xl">
              Products
            </h2>
            <Badge variant="secondary">{products.length}</Badge>
          </div>
          <p className="text-muted-foreground">
            Approved digital products from {displayName}.
          </p>
        </div>

        {products.length === 0 ? (
          <Empty className="border border-dashed bg-background py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Package aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No products available</EmptyTitle>
              <EmptyDescription>
                This seller does not have any approved products listed right
                now. Check back again soon.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/explore" />}
              >
                Explore products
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
      </section>
    </div>
  );
}
