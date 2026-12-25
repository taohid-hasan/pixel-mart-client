"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogIn,
  RefreshCw,
  Undo2,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  PaymentStatusCard,
  type PaymentDetailRow,
} from "@/components/payment/payment-status-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, getOrder } from "@/lib/api";
import { buildAuthHref } from "@/lib/auth-redirect";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Order } from "@/lib/marketplace-types";

interface SuccessQuery {
  orderId: string | null;
  tranId: string | null;
  search: string;
}

interface LoadError {
  message: string;
  status: number;
}

function VerifyingCard() {
  return (
    <PaymentStatusCard
      icon={<Spinner className="size-6" />}
      iconClassName="bg-muted text-muted-foreground"
      title="Verifying payment..."
      description="Please wait while we check your order status with PixelMart."
    >
      <p className="flex items-center justify-center gap-2 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Spinner aria-hidden="true" />
        Checking order status from the server...
      </p>
    </PaymentStatusCard>
  );
}

export function PaymentSuccessView() {
  const { ready, isAuthenticated } = useAuth();
  const [query, setQuery] = useState<SuccessQuery | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setQuery({
      orderId: search.get("orderId") || search.get("order_id") || null,
      tranId: search.get("tranId") || search.get("tran_id") || null,
      search: window.location.search,
    });
  }, []);

  useEffect(() => {
    if (!query || !ready) return;
    if (!isAuthenticated || !query.orderId) {
      setLoading(false);
      setOrder(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getOrder(query.orderId)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setOrder(null);
        setError({
          message:
            err instanceof ApiError
              ? err.message
              : "We could not verify your payment status. Please try again.",
          status: err instanceof ApiError ? err.status : 0,
        });
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, isAuthenticated, query, ready]);

  if (!query || !ready) {
    return <VerifyingCard />;
  }

  const loginHref =
    buildAuthHref("/login", `/payment/success${query.search}`) ?? "/login";

  if (!isAuthenticated) {
    return (
      <PaymentStatusCard
        icon={<LogIn className="size-6" aria-hidden="true" />}
        iconClassName="bg-muted text-foreground"
        title="Sign in to verify payment"
        description="Sign in with the buyer account used at checkout so we can check your order status."
        details={[
          ...(query.orderId
            ? [{ label: "Order ID", value: query.orderId }]
            : []),
          ...(query.tranId
            ? [{ label: "Transaction ID", value: query.tranId }]
            : []),
        ]}
      >
        <div className="flex flex-col gap-2">
          <Button render={<Link href={loginHref} />}>
            <LogIn aria-hidden="true" />
            Sign in
          </Button>
          <Button variant="outline" render={<Link href="/explore" />}>
            <ArrowLeft aria-hidden="true" />
            Explore products
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  if (!query.orderId) {
    return (
      <PaymentStatusCard
        icon={<AlertTriangle className="size-6" aria-hidden="true" />}
        iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        title="Order reference missing"
        description="This payment link does not include an order reference, so there is no order to verify."
        details={
          query.tranId
            ? [{ label: "Transaction ID", value: query.tranId }]
            : []
        }
      >
        <div className="flex flex-col gap-2">
          <Button render={<Link href="/dashboard/buyer" />}>
            <LayoutDashboard aria-hidden="true" />
            Go to dashboard
          </Button>
          <Button variant="outline" render={<Link href="/explore" />}>
            <ArrowLeft aria-hidden="true" />
            Explore products
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  if (loading) {
    return <VerifyingCard />;
  }

  if (error) {
    return (
      <PaymentStatusCard
        icon={<AlertTriangle className="size-6" aria-hidden="true" />}
        iconClassName="bg-destructive/10 text-destructive"
        title="Could not verify payment"
        description="We could not check your order status right now. Please try again."
        details={[
          { label: "Order ID", value: query.orderId },
          ...(query.tranId
            ? [{ label: "Transaction ID", value: query.tranId }]
            : []),
        ]}
      >
        <Alert variant="destructive">
          <AlertTitle>Status check failed</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          {error.status === 401 ? (
            <Button variant="outline" render={<Link href={loginHref} />}>
              <LogIn aria-hidden="true" />
              Sign in again
            </Button>
          ) : (
            <Button variant="outline" render={<Link href="/dashboard/buyer" />}>
              <LayoutDashboard aria-hidden="true" />
              Go to dashboard
            </Button>
          )}
        </div>
      </PaymentStatusCard>
    );
  }

  if (!order) {
    return <VerifyingCard />;
  }

  const status = String(order.status ?? "").toLowerCase();
  const baseDetails: PaymentDetailRow[] = [
    { label: "Order ID", value: order.id },
    { label: "Transaction ID", value: order.transactionId },
    { label: "Final amount", value: formatCurrency(order.finalAmount) },
  ];
  const items = Array.isArray(order.items) ? order.items : [];

  if (status === "paid" || status === "completed") {
    const successDetails = order.paidAt
      ? [
          ...baseDetails,
          { label: "Paid at", value: formatDateTime(order.paidAt) },
        ]
      : baseDetails;

    return (
      <PaymentStatusCard
        icon={<CheckCircle2 className="size-6" aria-hidden="true" />}
        iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        title="Payment successful"
        description="We verified your order with PixelMart and your payment is confirmed."
        details={successDetails}
      >
        {items.length > 0 ? (
          <div className="flex flex-col gap-2 rounded-lg border bg-background p-4">
            <h2 className="text-sm font-medium">Purchased items</h2>
            <ul className="flex flex-col gap-2">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <span className="min-w-0 break-words text-foreground">
                    {item.name}
                  </span>
                  <span className="shrink-0 font-medium text-muted-foreground">
                    {formatCurrency(item.unitAmount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <Button render={<Link href="/dashboard/buyer" />}>
            <LayoutDashboard aria-hidden="true" />
            Go to dashboard
          </Button>
          <Button variant="outline" render={<Link href="/explore" />}>
            <ArrowLeft aria-hidden="true" />
            Explore products
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  if (status === "pending") {
    return (
      <PaymentStatusCard
        icon={<Clock className="size-6" aria-hidden="true" />}
        iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        title="Payment pending"
        description="We checked your order and final payment confirmation has not arrived yet. If you completed payment, it may take a moment to update."
        details={baseDetails}
      >
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RefreshCw aria-hidden="true" />
            Check status again
          </Button>
          <Button variant="outline" render={<Link href="/dashboard/buyer" />}>
            <LayoutDashboard aria-hidden="true" />
            Go to dashboard
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  if (status === "failed") {
    return (
      <PaymentStatusCard
        icon={<XCircle className="size-6" aria-hidden="true" />}
        iconClassName="bg-destructive/10 text-destructive"
        title="Payment failed"
        description="We checked this order and the payment did not complete. Your cart is still available so you can try again."
        details={baseDetails}
      >
        <div className="flex flex-col gap-2">
          <Button render={<Link href="/checkout" />}>
            <RefreshCw aria-hidden="true" />
            Try payment again
          </Button>
          <Button variant="outline" render={<Link href="/cart" />}>
            <ArrowLeft aria-hidden="true" />
            Back to cart
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  if (status === "cancelled") {
    return (
      <PaymentStatusCard
        icon={<Undo2 className="size-6" aria-hidden="true" />}
        iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        title="Payment cancelled"
        description="We checked this order and the payment was cancelled before it completed. Your cart is still available so you can try again."
        details={baseDetails}
      >
        <div className="flex flex-col gap-2">
          <Button render={<Link href="/checkout" />}>
            <RefreshCw aria-hidden="true" />
            Return to checkout
          </Button>
          <Button variant="outline" render={<Link href="/cart" />}>
            <ArrowLeft aria-hidden="true" />
            Back to cart
          </Button>
        </div>
      </PaymentStatusCard>
    );
  }

  return (
    <PaymentStatusCard
      icon={<AlertTriangle className="size-6" aria-hidden="true" />}
      iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
      title="Payment status unavailable"
      description="We found your order, but its payment status is not final yet. Please check again in a moment."
      details={[
        ...baseDetails,
        { label: "Status", value: String(order.status ?? "unknown") },
      ]}
    >
      <div className="flex flex-col gap-2">
        <Button type="button" onClick={() => setAttempt((value) => value + 1)}>
          <RefreshCw aria-hidden="true" />
          Check status again
        </Button>
        <Button variant="outline" render={<Link href="/dashboard/buyer" />}>
          <LayoutDashboard aria-hidden="true" />
          Go to dashboard
        </Button>
      </div>
    </PaymentStatusCard>
  );
}
