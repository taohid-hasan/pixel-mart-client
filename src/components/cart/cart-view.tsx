"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImageOff,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { OrderTotals } from "@/components/cart/order-totals";
import { getFileTypeLabel } from "@/components/explore/explore-options";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, clearCart, getCart, removeCartItem } from "@/lib/api";
import { formatBytes, formatCurrency } from "@/lib/format";
import type { CartState } from "@/lib/marketplace-types";

function CartSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
      aria-label="Loading cart"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="gap-0 py-4">
              <CardContent className="flex gap-4 px-4">
                <Skeleton className="h-24 w-32 shrink-0 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="mt-auto h-5 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="gap-0 py-0">
          <CardContent className="flex flex-col gap-4 p-5">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function CartView() {
  const { ready, isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getCart()
      .then((state) => {
        if (cancelled) return;
        setCart(state);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCart(null);
        setError(
          err instanceof ApiError
            ? err.message
            : "We could not load your cart. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, isAuthenticated, ready]);

  async function handleRemove(productId: string, name: string) {
    if (removingId || clearing) return;
    setRemovingId(productId);
    try {
      const updated = await removeCartItem(productId);
      setCart(updated);
      toast.add({
        title: "Removed from cart",
        description: `${name} was removed from your cart.`,
        type: "success",
      });
    } catch (err: unknown) {
      toast.add({
        title: "Could not remove item",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setRemovingId(null);
    }
  }

  async function handleClear() {
    if (clearing || removingId) return;
    setClearing(true);
    try {
      const updated = await clearCart();
      setCart(updated);
      toast.add({
        title: "Cart cleared",
        description: "All items were removed from your cart.",
        type: "success",
      });
    } catch (err: unknown) {
      toast.add({
        title: "Could not clear cart",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setClearing(false);
    }
  }

  if (loading || !ready) {
    return <CartSkeleton />;
  }

  if (!isAuthenticated) {
    return <CartSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-2xl leading-tight sm:text-3xl">Shopping cart</h1>
        <Alert variant="destructive" className="mt-6">
          <AlertTitle>Could not load your cart</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error}</span>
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
                Browse products
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const summary = cart?.summary ?? {
    itemCount: 0,
    subtotal: 0,
    discount: 0,
    finalAmount: 0,
  };

  if (!cart || items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-2xl leading-tight sm:text-3xl">Shopping cart</h1>
        <Empty className="mt-6 border border-dashed bg-background py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShoppingCart aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Your cart is empty</EmptyTitle>
            <EmptyDescription>
              Explore digital products and add your favorites to see them here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/explore" />}>
              <ArrowLeft aria-hidden="true" />
              Explore products
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const busy = clearing || removingId !== null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl leading-tight sm:text-3xl">
              Shopping cart
            </h1>
            <Badge variant="secondary">
              {items.length} {items.length === 1 ? "item" : "items"}
            </Badge>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={busy}
          >
            {clearing ? (
              <Spinner aria-hidden="true" />
            ) : (
              <Trash2 aria-hidden="true" />
            )}
            {clearing ? "Clearing..." : "Clear cart"}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Review your items and your server-calculated totals before checkout.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const hasDiscount =
              item.discountPrice !== null &&
              item.discountPrice !== undefined &&
              item.discountPrice < item.price;
            const creatorName =
              item.creator?.storeName ||
              item.creator?.name ||
              "PixelMart creator";
            const fileTypeLabel = item.fileType
              ? getFileTypeLabel(item.fileType)
              : "—";
            const fileSizeLabel =
              Number.isFinite(item.fileSize) && item.fileSize > 0
                ? formatBytes(item.fileSize)
                : "—";
            const removing = removingId === item.productId;

            return (
              <li key={item.productId}>
                <Card className="gap-0 py-4">
                  <CardContent className="flex flex-col gap-4 px-4 sm:flex-row">
                    <Link
                      href={`/products/${encodeURIComponent(item.productId)}`}
                      className="relative h-40 w-full shrink-0 overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-24 sm:w-32"
                      aria-label={`View ${item.name}`}
                    >
                      {item.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-6" aria-hidden="true" />
                        </span>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-col gap-1">
                          <Link
                            href={`/products/${encodeURIComponent(item.productId)}`}
                            className="line-clamp-2 text-base leading-snug font-semibold outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            {item.name}
                          </Link>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            {item.category?.name ? (
                              <Badge variant="secondary">
                                {item.category.name}
                              </Badge>
                            ) : null}
                            <span className="truncate">{creatorName}</span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            handleRemove(item.productId, item.name)
                          }
                          disabled={busy}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          {removing ? (
                            <Spinner aria-hidden="true" />
                          ) : (
                            <Trash2 aria-hidden="true" />
                          )}
                          <span className="hidden sm:inline">
                            {removing ? "Removing..." : "Remove"}
                          </span>
                        </Button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>File type: {fileTypeLabel}</span>
                        <span>File size: {fileSizeLabel}</span>
                      </div>

                      <div className="mt-auto flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-semibold text-foreground">
                          {formatCurrency(item.effectivePrice)}
                        </span>
                        {hasDiscount ? (
                          <>
                            <span className="text-sm text-muted-foreground line-through">
                              {formatCurrency(item.price)}
                            </span>
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              Save{" "}
                              {formatCurrency(item.price - item.effectivePrice)}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>

        <Card className="gap-0 py-0 lg:sticky lg:top-24">
          <CardHeader className="border-b px-5 py-4">
            <CardTitle>
              <h2 className="text-lg">Order summary</h2>
            </CardTitle>
            <CardDescription>
              {summary.itemCount}{" "}
              {summary.itemCount === 1 ? "item" : "items"} in your cart
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 p-5">
            <OrderTotals summary={summary} />
            <Button
              className="w-full"
              size="lg"
              render={<Link href="/checkout" />}
            >
              Proceed to checkout
              <ArrowRight aria-hidden="true" />
            </Button>
            <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              Payment is completed securely through the SSLCommerz gateway.
            </p>
            <Button
              variant="ghost"
              className="w-full"
              render={<Link href="/explore" />}
            >
              <ArrowLeft aria-hidden="true" />
              Continue shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
