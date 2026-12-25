"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Package, RefreshCw } from "lucide-react";
import { OrderDownloadButton } from "@/components/buyer/order-download-button";
import { OrderStatusBadge } from "@/components/buyer/order-status-badge";
import { OrderTotals } from "@/components/cart/order-totals";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getOrder } from "@/lib/api";
import { isPaidOrderStatus } from "@/lib/buyer";
import {
  formatBytes,
  formatCurrency,
  formatDateTime,
} from "@/lib/format";
import type { Order } from "@/lib/marketplace-types";

interface OrderDetailsDialogProps {
  orderId: string | null;
  onOpenChange: (open: boolean) => void;
}

function shortOrderId(id: string) {
  return id.length > 8 ? id.slice(-8) : id;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono text-xs break-all text-foreground sm:text-right">
        {value}
      </dd>
    </div>
  );
}

function OrderDetailsContent({ order }: { order: Order }) {
  const paid = isPaidOrderStatus(order.status);
  const items = Array.isArray(order.items) ? order.items : [];

  const paymentRows: Array<{ label: string; value: string }> = [
    { label: "Order ID", value: order.id },
    { label: "Transaction ID", value: order.transactionId },
    { label: "Payment method", value: order.paymentMethod || "—" },
    { label: "Paid at", value: formatDateTime(order.paidAt) },
  ];
  if (order.paymentDetails?.gateway) {
    paymentRows.push({
      label: "Gateway",
      value: order.paymentDetails.gateway,
    });
  }
  if (order.paymentDetails?.bankTranId) {
    paymentRows.push({
      label: "Bank transaction ID",
      value: order.paymentDetails.bankTranId,
    });
  }
  const cardSummary = [
    order.paymentDetails?.cardBrand,
    order.paymentDetails?.cardType,
    order.paymentDetails?.cardIssuer,
  ]
    .filter(Boolean)
    .join(" · ");
  if (cardSummary) {
    paymentRows.push({ label: "Card", value: cardSummary });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.status} />
        <span className="text-xs text-muted-foreground">
          Placed {formatDateTime(order.createdAt)}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">
          Items ({items.length})
        </h3>
        <ul className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li
              key={`${item.productId}-${index}`}
              className="flex flex-col gap-3 rounded-lg border bg-background p-3 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
                  {item.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <Package className="size-5" aria-hidden="true" />
                  )}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-medium break-words">
                    {item.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.fileType} · {formatBytes(item.fileSize)}
                  </span>
                  {item.lastDownloadedAt ? (
                    <span className="text-xs text-muted-foreground">
                      Last downloaded{" "}
                      {formatDateTime(item.lastDownloadedAt)}
                      {item.downloadCount > 0
                        ? ` (${item.downloadCount}×)`
                        : ""}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <span className="text-sm font-medium">
                  {formatCurrency(item.unitAmount)}
                </span>
                {paid ? (
                  <OrderDownloadButton
                    orderId={order.id}
                    productId={item.productId}
                    productName={item.name}
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Download available after payment
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Separator />

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Payment summary</h3>
        <OrderTotals
          summary={{
            itemCount: items.length,
            subtotal: order.subtotal,
            discount: order.discount,
            finalAmount: order.finalAmount,
          }}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
        <h3 className="text-sm font-medium">Order information</h3>
        <dl className="flex flex-col gap-2.5">
          {paymentRows.map((row) => (
            <DetailRow key={row.label} label={row.label} value={row.value} />
          ))}
        </dl>
      </div>
    </div>
  );
}

export function OrderDetailsDialog({
  orderId,
  onOpenChange,
}: OrderDetailsDialogProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setOrder(null);

    getOrder(orderId)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load order details. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, orderId]);

  return (
    <Dialog open={Boolean(orderId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-5 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {order
              ? `Order #${shortOrderId(order.id)}`
              : "Order details"}
          </DialogTitle>
          <DialogDescription>
            {order
              ? `Transaction ${order.transactionId}`
              : "View your items, payment details, and download links."}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div
            className="flex flex-col gap-4"
            aria-busy="true"
            aria-label="Loading order details"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-4 w-40" />
            </div>
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="flex items-start justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-md" />
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTriangle aria-hidden="true" />
            <AlertTitle>Could not load order details</AlertTitle>
            <AlertDescription className="flex flex-col gap-3">
              <span>{error}</span>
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
        ) : order ? (
          <OrderDetailsContent order={order} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
