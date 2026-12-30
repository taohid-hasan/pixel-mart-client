"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CreditCard,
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
  getAdminPayments,
  type AdminListMeta,
  type AdminPayment,
} from "@/lib/api";
import {
  formatBdt,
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

function PaymentsSkeleton() {
  return (
    <div
      className="grid gap-4 xl:grid-cols-2"
      aria-busy="true"
      aria-label="Loading payments"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3.5 w-40" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-36 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function getCardSummary(payment: AdminPayment) {
  const details = payment.validationDetails;
  if (!details) return "—";
  const parts = [
    details.cardBrand,
    details.cardType,
    details.cardIssuer,
    details.cardIssuerCountry,
  ]
    .map((value) => value?.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

export function AdminPaymentsView() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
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

  const loadPayments = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminPayments({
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

      setPayments(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load payments. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments, refreshKey]);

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
        <h2 className="text-2xl">Payments</h2>
        <p className="text-muted-foreground">
          Review payment transactions, gateway validation details, and failure
          reasons across PixelMart.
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
            placeholder="Search by transaction ID, validation ID, or bank transaction ID"
            aria-label="Search payments by transaction ID, validation ID, or bank transaction ID"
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
            aria-label="Filter payments by status"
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
        <PaymentsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load payments</AlertTitle>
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
      ) : payments.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <CreditCard aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters ? "No matching payments" : "No payments yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No payments match your search and status filter. Try changing or clearing them."
                : "When buyers initiate payments, gateway transactions and validation details will appear here."}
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
            <h3>Transactions</h3>
            <Badge variant="secondary">{meta.total.toLocaleString()}</Badge>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            {payments.map((payment) => {
              const details = payment.validationDetails;
              const buyerName =
                payment.buyer?.name?.trim() || "Unknown buyer";
              const buyerEmail = payment.buyer?.email?.trim() || "";
              const cardSummary = getCardSummary(payment);
              const usdAmount =
                typeof payment.usdAmount === "number" &&
                Number.isFinite(payment.usdAmount)
                  ? payment.usdAmount
                  : payment.amount;
              const bdtAmount =
                typeof payment.bdtAmount === "number" &&
                Number.isFinite(payment.bdtAmount)
                  ? payment.bdtAmount
                  : null;
              const validatedInBdt =
                (details?.currency ?? "").toUpperCase() === "BDT";
              return (
                <Card
                  key={`${payment.orderId}-${payment.transactionId}`}
                  className="h-full"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <CreditCard
                            className="size-5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <CardTitle>
                            <h3 className="font-mono text-sm break-all">
                              {payment.transactionId || "No transaction ID"}
                            </h3>
                          </CardTitle>
                          <CardDescription className="break-words">
                            <span className="font-medium text-foreground">
                              {buyerName}
                            </span>
                            {buyerEmail ? ` · ${buyerEmail}` : ""}
                          </CardDescription>
                        </div>
                      </div>
                      <OrderStatusBadge
                        status={payment.status}
                        className="shrink-0"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <dl className="grid gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-2">
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Amount
                        </dt>
                        <dd className="flex flex-col gap-0.5 font-semibold">
                          <span>{formatCurrency(usdAmount)}</span>
                          {bdtAmount !== null ? (
                            <span className="text-xs font-normal text-muted-foreground">
                              {formatBdt(bdtAmount)}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Payment method
                        </dt>
                        <dd className="capitalize">
                          {payment.paymentMethod || "—"}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5 sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">
                          Order ID
                        </dt>
                        <dd className="font-mono text-xs break-all">
                          {payment.orderId || "—"}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Initiated
                        </dt>
                        <dd>{formatDateTime(payment.createdAt)}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <dt className="text-xs text-muted-foreground">
                          Paid at
                        </dt>
                        <dd>
                          {payment.paidAt
                            ? formatDateTime(payment.paidAt)
                            : "Not paid"}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-col gap-2">
                      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Gateway validation
                      </h4>
                      {details ? (
                        <dl className="grid gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-2">
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Gateway
                            </dt>
                            <dd className="capitalize">
                              {details.gateway || "—"}
                            </dd>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Validation ID
                            </dt>
                            <dd className="font-mono text-xs break-all">
                              {details.validationId || "—"}
                            </dd>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Bank transaction ID
                            </dt>
                            <dd className="font-mono text-xs break-all">
                              {details.bankTranId || "—"}
                            </dd>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Card
                            </dt>
                            <dd className="break-words">{cardSummary}</dd>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Validated amount
                            </dt>
                            <dd>
                              {validatedInBdt
                                ? formatBdt(details.paidAmount)
                                : formatCurrency(details.paidAmount)}
                              {details.currency ? (
                                <span className="ml-1 text-xs text-muted-foreground">
                                  {details.currency}
                                </span>
                              ) : null}
                            </dd>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <dt className="text-xs text-muted-foreground">
                              Validated at
                            </dt>
                            <dd>{formatDateTime(details.validatedAt)}</dd>
                          </div>
                        </dl>
                      ) : (
                        <p className="rounded-lg border border-dashed bg-muted/10 p-3 text-sm text-muted-foreground">
                          No gateway validation details were recorded for this
                          transaction.
                        </p>
                      )}
                    </div>

                    {payment.failureReason ? (
                      <Alert variant="destructive" className="mt-auto">
                        <AlertTitle>Failure reason</AlertTitle>
                        <AlertDescription className="break-words whitespace-pre-line">
                          {payment.failureReason}
                        </AlertDescription>
                      </Alert>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {payments.length} of {meta.total.toLocaleString()}{" "}
              payment{meta.total === 1 ? "" : "s"}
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
