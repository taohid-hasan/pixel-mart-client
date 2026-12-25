"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Package,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { OrderDetailsDialog } from "@/components/buyer/order-details-dialog";
import { OrderDownloadButton } from "@/components/buyer/order-download-button";
import { OrderStatusBadge } from "@/components/buyer/order-status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError, getOrders, type OrderListMeta } from "@/lib/api";
import { isPaidOrderStatus } from "@/lib/buyer";
import { formatBytes, formatCurrency, formatDate } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/marketplace-types";

const PAGE_SIZE = 10;

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

function shortOrderId(id: string) {
  return id.length > 8 ? id.slice(-8) : id;
}

export function PurchasesView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [meta, setMeta] = useState<OrderListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOrders({
        page,
        limit: PAGE_SIZE,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as OrderStatus),
      });
      setOrders(result.items);
      setMeta(result.meta);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your purchases. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    let cancelled = false;
    void loadOrders().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadOrders, refreshKey]);

  const hasFilter = statusFilter !== "all";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">My Purchases</h2>
        <p className="text-muted-foreground">
          View your order history, check payment status, and download paid
          products.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-48"
            aria-label="Filter orders by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((filter) => (
              <SelectItem key={filter.value} value={filter.value}>
                {filter.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load purchases</AlertTitle>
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
      ) : loading ? (
        <div
          className="rounded-xl border bg-background"
          aria-busy="true"
          aria-label="Loading purchases"
        >
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </div>
      ) : orders.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilter ? (
                <SearchX aria-hidden="true" />
              ) : (
                <Package aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilter ? "No matching orders" : "No purchases yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilter
                ? "There are no orders with this payment status. Try another status or clear the filter."
                : "When you buy digital products, your orders, payment status, and downloads will appear here."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {hasFilter ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                Clear filter
              </Button>
            ) : (
              <Button render={<Link href="/explore" />}>
                Explore products
              </Button>
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Placed</TableHead>
                <TableHead className="min-w-64">Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const items = Array.isArray(order.items) ? order.items : [];
                const paid = isPaidOrderStatus(order.status);
                return (
                  <TableRow key={order.id}>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">
                          #{shortOrderId(order.id)}
                        </span>
                        <span
                          className="max-w-36 truncate font-mono text-xs text-muted-foreground"
                          title={order.transactionId}
                        >
                          {order.transactionId}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <ul className="flex flex-col gap-2 py-1">
                        {items.map((item, index) => (
                          <li
                            key={`${item.productId}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-2"
                          >
                            <div className="flex min-w-0 flex-col">
                              <span
                                className="max-w-60 truncate text-sm font-medium"
                                title={item.name}
                              >
                                {item.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {item.fileType} · {formatBytes(item.fileSize)}
                              </span>
                            </div>
                            {paid ? (
                              <OrderDownloadButton
                                orderId={order.id}
                                productId={item.productId}
                                productName={item.name}
                              />
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">
                      {formatCurrency(order.finalAmount)}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        <Eye aria-hidden="true" />
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {orders.length} of {meta.total} order
              {meta.total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      <OrderDetailsDialog
        orderId={selectedOrderId}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
      />
    </div>
  );
}
