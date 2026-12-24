"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CalendarClock,
  FileText,
  HardDrive,
  PackageX,
  RefreshCw,
  ShoppingCart,
  Star,
  Store,
  Tag,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getFileTypeLabel } from "@/components/explore/explore-options";
import { Reveal } from "@/components/motion/reveal";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductReviews } from "@/components/products/product-reviews";
import { RatingStars } from "@/components/products/rating-stars";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/components/providers/auth-provider";
import { ApiError, addToCart, getPublicProduct } from "@/lib/api";
import { buildAuthHref } from "@/lib/auth-redirect";
import { formatBytes, formatCurrency, formatDate } from "@/lib/format";
import type { PublicProduct } from "@/lib/marketplace-types";

type PurchaseAction = "cart" | "buy";

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function parseAction(value: string | null): PurchaseAction | null {
  return value === "cart" || value === "buy" ? value : null;
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium" title={value}>
          {value}
        </dd>
      </div>
    </div>
  );
}

function ProductBreadcrumb({ product }: { product: PublicProduct | null }) {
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
        {product?.category?.name ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                render={
                  <Link
                    href={`/explore?category=${encodeURIComponent(product.category.slug)}`}
                  />
                }
              >
                {product.category.name}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </>
        ) : null}
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="line-clamp-1 max-w-48 sm:max-w-xs">
            {product?.name ?? "Product"}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
      aria-label="Loading product details"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="hidden h-4 w-24 sm:block" />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="flex flex-col gap-3">
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="aspect-[16/10] w-full rounded-lg" />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-8 w-5/6" />
          <Skeleton className="h-8 w-1/2" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <Skeleton className="h-16 w-full rounded-xl" />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Skeleton className="h-10 flex-1 rounded-lg" />
            <Skeleton className="h-10 flex-1 rounded-lg" />
          </div>
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-4">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function ProductDetailView({ productId }: { productId: string }) {
  const router = useRouter();
  const { ready, isAuthenticated } = useAuth();

  const [product, setProduct] = useState<PublicProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [pendingAction, setPendingAction] = useState<PurchaseAction | null>(
    null,
  );
  const [actionParam, setActionParam] = useState<PurchaseAction | null>(null);
  const autoActionRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setActionParam(parseAction(params.get("action")));
  }, [productId]);

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setLoading(false);
      setNotFound(true);
      setError("Product not found.");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    getPublicProduct(productId)
      .then((item) => {
        if (cancelled) return;
        setProduct(item);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setProduct(null);
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true);
          setError(err.message);
          return;
        }
        setError(
          err instanceof ApiError
            ? err.message
            : "We could not load this product. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, productId]);

  const performAction = useCallback(
    async (kind: PurchaseAction) => {
      if (!product) return;
      setPendingAction(kind);
      try {
        let cart: Awaited<ReturnType<typeof addToCart>> | null = null;
        try {
          cart = await addToCart(product.id);
        } catch (err: unknown) {
          const alreadyInCart =
            kind === "buy" &&
            err instanceof ApiError &&
            err.status === 409 &&
            /cart/i.test(err.message);
          if (!alreadyInCart) throw err;
        }

        if (kind === "buy") {
          toast.add({
            title: "Proceeding to checkout",
            description: `${product.name} is ready for checkout.`,
            type: "success",
          });
          router.push("/checkout");
          return;
        }

        const itemCount = cart?.summary?.itemCount ?? 0;
        toast.add({
          title: "Added to cart",
          description: `${product.name} was added to your cart${
            itemCount > 0
              ? ` (${itemCount} ${itemCount === 1 ? "item" : "items"} in cart)`
              : ""
          }.`,
          type: "success",
        });
      } catch (err: unknown) {
        toast.add({
          title:
            kind === "buy" ? "Could not buy now" : "Could not add to cart",
          description:
            err instanceof ApiError
              ? err.message
              : "Something went wrong. Please try again.",
          type: "error",
        });
      } finally {
        setPendingAction(null);
      }
    },
    [product, router],
  );

  // Guests sent to login return with ?action=cart|buy. Complete that action
  // once, then remove the query param so refreshing does not repeat it.
  useEffect(() => {
    if (!product || !ready) return;
    if (!actionParam) {
      autoActionRef.current = null;
      return;
    }

    const key = `${product.id}:${actionParam}`;
    if (autoActionRef.current === key) return;
    autoActionRef.current = key;
    setActionParam(null);

    router.replace(`/products/${encodeURIComponent(product.id)}`, {
      scroll: false,
    });

    if (isAuthenticated) {
      void performAction(actionParam);
    }
  }, [actionParam, isAuthenticated, performAction, product, ready, router]);

  function handleActionClick(kind: PurchaseAction) {
    if (!product || !ready || pendingAction) return;

    if (!isAuthenticated) {
      const target = `/products/${encodeURIComponent(product.id)}?action=${kind}`;
      toast.add({
        title: "Login required",
        description: "Sign in to continue and we'll bring you right back.",
        type: "info",
      });
      router.push(buildAuthHref("/login", target) ?? "/login");
      return;
    }

    void performAction(kind);
  }

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (notFound) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <ProductBreadcrumb product={null} />
        <Empty className="mt-6 border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageX aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Product not found</EmptyTitle>
            <EmptyDescription>
              This product may be unavailable, archived, or the link may be
              incorrect.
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

  if (error || !product) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <ProductBreadcrumb product={null} />
        <Alert variant="destructive" className="mt-6">
          <AlertTitle>Could not load product</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>
              {error ?? "We could not load this product. Please try again."}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAttempt((value) => value + 1)}
              >
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/explore" />}
              >
                <ArrowLeft aria-hidden="true" />
                Back to explore
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const creator = product.creator;
  const creatorName =
    creator?.storeName || creator?.name || "PixelMart creator";
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const currentPrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const savings = hasDiscount ? product.price - currentPrice : 0;
  const rating = Number.isFinite(product.rating) ? product.rating : 0;
  const salesCount = Number.isFinite(product.salesCount)
    ? product.salesCount
    : 0;
  const reviewCount = Number.isFinite(product.reviewCount)
    ? product.reviewCount
    : 0;
  const fileTypeLabel = product.fileType
    ? getFileTypeLabel(product.fileType)
    : "—";
  const fileSizeLabel =
    Number.isFinite(product.fileSize) && product.fileSize > 0
      ? formatBytes(product.fileSize)
      : "—";
  const tags = (Array.isArray(product.tags) ? product.tags : [])
    .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
    .filter((tag) => tag.length > 0);
  const listedDate = formatDate(product.createdAt);
  const updatedDate = formatDate(product.updatedAt ?? product.createdAt);
  const actionsDisabled = !ready || pendingAction !== null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <ProductBreadcrumb product={product} />

      <div className="mt-6 flex flex-col gap-10 sm:mt-8 sm:gap-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          <Reveal>
            <ProductGallery key={product.id} product={product} />
          </Reveal>

          <Reveal delay={0.05} className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {product.category?.name ? (
                  <Badge
                    variant="secondary"
                    render={
                      <Link
                        href={`/explore?category=${encodeURIComponent(product.category.slug)}`}
                      />
                    }
                  >
                    {product.category.name}
                  </Badge>
                ) : null}
                {product.isFeatured ? (
                  <Badge className="gap-1">
                    <Star className="size-3 fill-current" aria-hidden="true" />
                    Featured
                  </Badge>
                ) : null}
              </div>

              <h1 className="text-2xl leading-tight sm:text-3xl">
                {product.name}
              </h1>

              {product.shortDescription ? (
                <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                  {product.shortDescription}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                {reviewCount > 0 ? (
                  <a
                    href="#product-reviews"
                    className="flex items-center gap-1.5 rounded-md outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <RatingStars rating={rating} />
                    <span className="font-medium">{rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">
                      ({reviewCount}{" "}
                      {reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </a>
                ) : (
                  <span className="text-muted-foreground">No reviews yet</span>
                )}
                <span className="text-muted-foreground">
                  {salesCount} {salesCount === 1 ? "sale" : "sales"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-x-3 gap-y-1 rounded-xl border bg-muted/30 p-4">
              <span className="text-3xl leading-none font-semibold text-foreground">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <Badge className="mb-0.5">
                    Save {formatCurrency(savings)}
                  </Badge>
                </>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  className="h-10 w-full sm:flex-1"
                  onClick={() => handleActionClick("buy")}
                  disabled={actionsDisabled}
                >
                  {pendingAction === "buy" ? (
                    <Spinner aria-hidden="true" />
                  ) : (
                    <Zap aria-hidden="true" />
                  )}
                  {pendingAction === "buy" ? "Preparing checkout..." : "Buy Now"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-10 w-full sm:flex-1"
                  onClick={() => handleActionClick("cart")}
                  disabled={actionsDisabled}
                >
                  {pendingAction === "cart" ? (
                    <Spinner aria-hidden="true" />
                  ) : (
                    <ShoppingCart aria-hidden="true" />
                  )}
                  {pendingAction === "cart" ? "Adding..." : "Add to Cart"}
                </Button>
              </div>
              {ready && !isAuthenticated ? (
                <p className="text-xs text-muted-foreground">
                  You&apos;ll be asked to log in, then returned here to finish.
                </p>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-background p-4">
              <Fact
                icon={FileText}
                label="File type"
                value={fileTypeLabel}
              />
              <Fact
                icon={HardDrive}
                label="File size"
                value={fileSizeLabel}
              />
              <Fact
                icon={TrendingUp}
                label="Sales"
                value={`${salesCount} ${salesCount === 1 ? "sale" : "sales"}`}
              />
              <Fact
                icon={Star}
                label="Rating"
                value={
                  reviewCount > 0 ? `${rating.toFixed(1)} / 5` : "No ratings yet"
                }
              />
              <Fact icon={Calendar} label="Listed" value={listedDate} />
              <Fact
                icon={CalendarClock}
                label="Last updated"
                value={updatedDate}
              />
            </dl>

            {tags.length > 0 ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Tags</span>
                <ul className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <Badge variant="outline" className="gap-1 font-normal">
                        <Tag className="size-3" aria-hidden="true" />
                        {tag}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Card className="gap-0 py-0">
              <CardContent className="flex flex-col gap-4 p-4">
                <div className="flex items-center gap-3">
                  <Avatar size="lg" className="size-11 shrink-0">
                    {creator?.image ? (
                      <AvatarImage src={creator.image} alt={creatorName} />
                    ) : null}
                    <AvatarFallback>{getInitials(creatorName)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-xs tracking-wide text-muted-foreground uppercase">
                      Sold by
                    </span>
                    <h3 className="truncate text-base" title={creatorName}>
                      {creatorName}
                    </h3>
                    {creator?.name && creator.name !== creatorName ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {creator.name}
                      </span>
                    ) : null}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  render={
                    <Link
                      href={`/sellers/${encodeURIComponent(product.sellerId)}`}
                    />
                  }
                >
                  <Store aria-hidden="true" />
                  View seller profile
                  <ArrowUpRight aria-hidden="true" />
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </div>

        <Reveal>
          <section
            aria-labelledby="product-details-heading"
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h2 id="product-details-heading" className="text-xl sm:text-2xl">
                Product details
              </h2>
              <p className="text-sm text-muted-foreground">
                Full description and asset information for this digital
                product.
              </p>
            </div>
            <Card className="gap-0 py-0">
              <CardContent className="p-5">
                <p className="whitespace-pre-line text-sm leading-6 text-foreground/90">
                  {product.fullDescription?.trim() ||
                    product.shortDescription?.trim() ||
                    "No additional details were provided for this product."}
                </p>
              </CardContent>
            </Card>
          </section>
        </Reveal>

        <Reveal>
          <ProductReviews
            key={product.id}
            productId={product.id}
            rating={rating}
            reviewCount={reviewCount}
          />
        </Reveal>
      </div>
    </div>
  );
}
