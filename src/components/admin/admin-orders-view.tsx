"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Package,
  ReceiptText,
  RefreshCw,
  Search,
  SearchX,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/buyer/order-status-badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  getAdminOrders,
  type AdminListMeta,
  type AdminOrder,
} from "@/lib/api";
import {
  formatBytes,
  formatCurrency,
  formatDateTime,
} from "@/lib/format";
import type { OrderStatus } from "@/lib/marketplace-types";

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

function shortId(id: string) {
  return id.length > 8 ? id.slice(-8) : id;
}

function OrdersSkeleton() {
  return (
    <div
      className="grid gap-4 xl:grid-cols-2"
      aria-busy="true"
      aria-label="Loading orders"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-3.5 w-44" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AdminOrdersView() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [meta, setMeta] = useState<AdminListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadOrders = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminOrders({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as OrderStatus),
      });
      if (requestId !== requestIdRef.current) return;

      if (
        result.items.length === 0 &&
        page > 1 &&
        result.meta.totalPages < page
      ) {
        setPage(result.meta.totalPages);
        return;
      }

      setOrders(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load orders. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, refreshKey]);

  const hasFilters =
    searchInput.trim() !== "" ||
    debouncedSearch !== "" ||
    statusFilter !== "all";

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Orders</h2>
        <p className="text-muted-foreground">
          Inspect every order across PixelMart, including buyers, purchased
          items, payment status, commission, and seller earnings.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-56 sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setPage(1);
            }}
            placeholder="Search by order ID, transaction ID, or buyer email"
            aria-label="Search orders by order ID, transaction ID, or buyer email"
            className="pl-8"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label="Filter orders by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="self-start sm:self-auto"
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      {loading ? (
        <OrdersSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load orders</AlertTitle>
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
      ) : orders.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <ReceiptText aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters ? "No matching orders" : "No orders yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No orders match your search and status filter. Try changing or clearing them."
                : "When buyers place orders, they will appear here for inspection."}
            </EmptyDescription>
          </EmptyHeader>
          {hasFilters ? (
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h3>All orders</h3>
            <Badge variant="secondary">{meta.total.toLocaleString()}</Badge>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            {orders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const buyerName = order.buyer?.name?.trim() || "Unknown buyer";
              const buyerEmail = order.buyer?.email?.trim() || "";
              return (
                <Card key={order.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <ReceiptText
                            className="size-5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <CardTitle>
                            <h3 className="break-all">
                              Order #{shortId(order.id)}
                            </h3>
                          </CardTitle>
                          <CardDescription className="flex flex-col gap-0.5">
                            <span>
                              Placed {formatDateTime(order.createdAt)}
                            </span>
                            {order.paidAt ? (
                              <span>
                                Paid {formatDateTime(order.paidAt)}
                              </span>
                            ) : null}
                          </CardDescription>
                        </div>
                      </div>
                      <OrderStatusBadge
                        status={order.status}
                        className="shrink-0"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <dl className="grid gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-2">
                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Buyer
                        </dt>
                        <dd className="flex min-w-0 flex-col">
                          <span className="font-medium break-words">
                            {buyerName}
                          </span>
                          {buyerEmail ? (
                            <span className="text-xs break-all text-muted-foreground">
                              {buyerEmail}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Transaction ID
                        </dt>
                        <dd className="font-mono text-xs break-all">
                          {order.transactionId || "—"}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-2">
                      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Items ({items.length})
                      </h4>
                      {items.length === 0 ? (
                        <p className="rounded-lg border border-dashed bg-muted/10 p-3 text-sm text-muted-foreground">
                          No items recorded for this order.
                        </p>
                      ) : (
                        <ul className="flex flex-col divide-y rounded-lg border">
                          {items.map((item, index) => (
                            <li
                              key={`${item.productId}-${index}`}
                              className="flex items-start justify-between gap-3 p-2.5"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground">
                                  {item.thumbnail ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={item.thumbnail}
                                      alt={item.name}
                                      className="size-full object-cover"
                                    />
                                  ) : (
                                    <Package
                                      className="size-4"
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                                <div className="flex min-w-0 flex-col">
                                  <span className="text-sm font-medium break-words">
                                    {item.name}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {item.fileType || "file"} ·{" "}
                                    {formatBytes(item.fileSize)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex shrink-0 flex-col items-end text-right">
                                <span className="text-sm font-medium">
                                  {formatCurrency(item.unitAmount)}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  Fee {formatCurrency(item.platformCommission)}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <dl className="mt-auto grid grid-cols-2 gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-3">
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Total paid
                        </dt>
                        <dd className="font-semibold">
                          {formatCurrency(order.finalAmount)}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Subtotal
                        </dt>
                        <dd>{formatCurrency(order.subtotal)}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Discount
                        </dt>
                        <dd>{formatCurrency(order.discount)}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Platform commission
                        </dt>
                        <dd>{formatCurrency(order.totalCommission)}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Seller earnings
                        </dt>
                        <dd>{formatCurrency(order.totalSellerEarning)}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Payment method
                        </dt>
                        <dd className="capitalize">
                          {order.paymentMethod || "—"}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {orders.length} of {meta.total.toLocaleString()} order
              {meta.total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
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
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
