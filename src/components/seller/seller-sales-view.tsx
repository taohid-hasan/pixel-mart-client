"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  DollarSign,
  Percent,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import {
  SellerStatGrid,
  SellerStatsSkeleton,
  type SellerStat,
} from "@/components/seller/seller-stat-cards";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ApiError,
  getSellerAnalytics,
  type SellerAnalytics,
} from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";

function shortId(id: string) {
  return id.length > 8 ? id.slice(-8) : id;
}

function SalesSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading sales"
    >
      <SellerStatsSkeleton />
      <div className="rounded-xl border bg-background">
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SellerSalesView() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSellerAnalytics({ limit: 50, months: 12 });
      setAnalytics(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your sales. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadAnalytics().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadAnalytics, refreshKey]);

  const stats: SellerStat[] = analytics
    ? [
        {
          label: "Total sales",
          value: analytics.sales.toLocaleString(),
          description: "Paid units sold across your products",
          icon: ShoppingBag,
          iconClassName: "bg-primary/10 text-primary",
        },
        {
          label: "Gross revenue",
          value: formatCurrency(analytics.grossRevenue),
          description: "Total paid amount before fees",
          icon: DollarSign,
          iconClassName: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        },
        {
          label: "Platform commission",
          value: formatCurrency(analytics.commission),
          description: "Fees deducted from paid sales",
          icon: Percent,
          iconClassName:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
          label: "Net earnings",
          value: formatCurrency(analytics.earnings),
          description: "Your payout after commission",
          icon: Wallet,
          iconClassName:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Sales</h2>
        <p className="text-muted-foreground">
          Review every paid sale across your products, including fees and your
          net earnings.
        </p>
      </div>

      {loading ? (
        <SalesSkeleton />
      ) : error || !analytics ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load sales</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error ?? "Could not load seller analytics."}</span>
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
      ) : (
        <>
          <SellerStatGrid stats={stats} />

          {analytics.salesTable.length === 0 ? (
            <Empty className="border border-dashed bg-background py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ReceiptText aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No sales yet</EmptyTitle>
                <EmptyDescription>
                  When buyers purchase your products, each paid order and your
                  earnings will appear here.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button render={<Link href="/seller/products" />}>
                  Manage products
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-background">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-40">Order</TableHead>
                    <TableHead className="min-w-56">Product</TableHead>
                    <TableHead className="min-w-44">Buyer</TableHead>
                    <TableHead>Sale amount</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Your earning</TableHead>
                    <TableHead className="min-w-36">Sold</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics.salesTable.map((sale) => (
                    <TableRow key={`${sale.orderId}-${sale.productId}`}>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium">
                            #{shortId(sale.orderId)}
                          </span>
                          <span
                            className="max-w-36 truncate font-mono text-xs text-muted-foreground"
                            title={sale.transactionId}
                          >
                            {sale.transactionId || "—"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <Link
                          href={`/products/${sale.productId}`}
                          className="line-clamp-2 max-w-64 font-medium hover:underline"
                          title={sale.productName}
                        >
                          {sale.productName || "Product"}
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="max-w-40 truncate font-medium">
                            {sale.buyerName || "Customer"}
                          </span>
                          {sale.buyerEmail ? (
                            <span
                              className="max-w-44 truncate text-xs text-muted-foreground"
                              title={sale.buyerEmail}
                            >
                              {sale.buyerEmail}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(sale.unitAmount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatCurrency(sale.platformCommission)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(sale.sellerEarning)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDateTime(sale.soldAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-t px-4 py-3 text-xs text-muted-foreground">
                Showing {analytics.salesTable.length} of {analytics.sales} paid{" "}
                {analytics.sales === 1 ? "sale" : "sales"}
                {analytics.sales > analytics.salesTable.length
                  ? " (most recent shown)"
                  : ""}
                .
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Sales totals only include paid and completed orders. Commission is
            deducted by PixelMart from each paid sale.
          </p>
        </>
      )}
    </div>
  );
}
