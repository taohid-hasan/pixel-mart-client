"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ImageOff,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { OrderTotals } from "@/components/cart/order-totals";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, getCart, initCheckout } from "@/lib/api";
import { formatBdt, formatCurrency } from "@/lib/format";
import type { CartState } from "@/lib/marketplace-types";

const PHONE_MAX_LENGTH = 30;

function CheckoutSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-0 py-0">
          <CardContent className="flex flex-col gap-4 p-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="flex flex-col gap-4 p-5">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-6 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getSafeGatewayUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function CheckoutView() {
  const { ready, isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart || cart.items.length === 0 || submitting) return;

    const trimmedPhone = phone.trim();
    if (trimmedPhone.length > PHONE_MAX_LENGTH) {
      setSubmitError(
        `Phone number must not exceed ${PHONE_MAX_LENGTH} characters.`,
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const session = await initCheckout({
        phone: trimmedPhone || undefined,
      });
      const gatewayUrl = getSafeGatewayUrl(session.gatewayUrl);
      if (!gatewayUrl) {
        throw new ApiError(
          "The payment gateway returned an invalid redirect URL.",
          502,
        );
      }
      window.location.assign(gatewayUrl);
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "We could not start the payment. Please try again.";
      setSubmitError(message);
      setSubmitting(false);
      toast.add({
        title: "Payment could not be started",
        description: message,
        type: "error",
      });
    }
  }

  if (loading || !ready) {
    return <CheckoutSkeleton />;
  }

  if (!isAuthenticated) {
    return <CheckoutSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-2xl leading-tight sm:text-3xl">Checkout</h1>
        <Alert variant="destructive" className="mt-6">
          <AlertTitle>Could not load checkout</AlertTitle>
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
                render={<Link href="/cart" />}
              >
                <ArrowLeft aria-hidden="true" />
                Back to cart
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
  const exchangeRate = Number(summary.exchangeRate);
  const bdtAmount = Number(summary.bdtAmount);
  const hasBdtConversion =
    Number.isFinite(bdtAmount) &&
    bdtAmount > 0 &&
    Number.isFinite(exchangeRate) &&
    exchangeRate > 0;

  if (!cart || items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-2xl leading-tight sm:text-3xl">Checkout</h1>
        <Empty className="mt-6 border border-dashed bg-background py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShoppingCart aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Nothing to check out</EmptyTitle>
            <EmptyDescription>
              Your cart is empty. Add a product to your cart before starting
              checkout.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/explore" />}>
              <ArrowLeft aria-hidden="true" />
              Explore products
            </Button>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/cart" />}
            >
              Back to cart
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl leading-tight sm:text-3xl">Checkout</h1>
          <Badge variant="secondary">
            {items.length} {items.length === 1 ? "item" : "items"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Review your order and continue to SSLCommerz to complete payment.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-0 py-0">
          <CardHeader className="border-b px-5 py-4">
            <CardTitle>
              <h2 className="text-lg">Payment details</h2>
            </CardTitle>
            <CardDescription>
              Confirm your items, then you will be redirected to the secure
              SSLCommerz payment page.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <Label htmlFor="checkout-phone">
                  Phone number (optional)
                </Label>
                <Input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  maxLength={PHONE_MAX_LENGTH}
                  placeholder="e.g. 01700000000"
                  disabled={submitting}
                  aria-describedby="checkout-phone-help"
                />
                <p
                  id="checkout-phone-help"
                  className="text-xs text-muted-foreground"
                >
                  Used as the billing phone number for the payment gateway. Up
                  to {PHONE_MAX_LENGTH} characters.
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">
                <ShieldCheck
                  className="mt-0.5 size-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span>
                  Payments are processed securely by SSLCommerz. After
                  completing payment you will return to PixelMart and your
                  cart will be cleared automatically.
                </span>
              </div>

              {submitError ? (
                <Alert variant="destructive">
                  <AlertTitle>Payment could not be started</AlertTitle>
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="h-10 w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <LockKeyhole aria-hidden="true" />
                )}
                {submitting
                  ? "Redirecting to SSLCommerz..."
                  : "Proceed to payment"}
              </Button>

              <Button
                variant="ghost"
                className="w-full"
                render={<Link href="/cart" />}
              >
                <ArrowLeft aria-hidden="true" />
                Back to cart
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:sticky lg:top-24">
          <CardHeader className="border-b px-5 py-4">
            <CardTitle>
              <h2 className="text-lg">Order summary</h2>
            </CardTitle>
            <CardDescription>
              {summary.itemCount}{" "}
              {summary.itemCount === 1 ? "item" : "items"} in this order
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 p-5">
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                const hasDiscount =
                  item.discountPrice !== null &&
                  item.discountPrice !== undefined &&
                  item.discountPrice < item.price;
                return (
                  <li
                    key={item.productId}
                    className="flex items-start gap-3"
                  >
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                      {item.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageOff
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span
                        className="line-clamp-2 text-sm leading-snug font-medium"
                        title={item.name}
                      >
                        {item.name}
                      </span>
                      {item.creator?.storeName || item.creator?.name ? (
                        <span className="truncate text-xs text-muted-foreground">
                          {item.creator?.storeName || item.creator?.name}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5 text-sm">
                      <span className="font-medium">
                        {formatCurrency(item.effectivePrice)}
                      </span>
                      {hasDiscount ? (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatCurrency(item.price)}
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t pt-4">
              <OrderTotals summary={summary} />
            </div>

            {hasBdtConversion ? (
              <p className="rounded-lg border bg-muted/40 px-3 py-2 text-sm font-medium">
                You will pay {formatBdt(bdtAmount)} (1 USD = {exchangeRate} BDT)
              </p>
            ) : null}

            <p className="text-xs leading-5 text-muted-foreground">
              Totals are calculated by the server from the current prices in
              your cart.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
