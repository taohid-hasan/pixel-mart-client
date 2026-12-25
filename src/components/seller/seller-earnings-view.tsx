"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  DollarSign,
  Percent,
  RefreshCw,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { SellerEarningsChart } from "@/components/seller/seller-charts";
import {
  SellerStatGrid,
  SellerStatsSkeleton,
  type SellerStat,
} from "@/components/seller/seller-stat-cards";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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

function formatCommissionRate(rate: number) {
  const safeRate = Number.isFinite(rate) ? rate : 0;
  const percentage = safeRate <= 1 ? safeRate * 100 : safeRate;
  return `${Number(percentage.toFixed(1))}%`;
}

function EarningsSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading earnings"
    >
      <SellerStatsSkeleton />
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-3.5 w-56" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full rounded-lg" />
        </CardContent>
      </Card>
      <div className="rounded-xl border bg-background">
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SellerEarningsView() {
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
          : "Could not load your earnings. Please try again.",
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
          label: "Net earnings",
          value: formatCurrency(analytics.earnings),
          description: "Your payout after platform commission",
          icon: Wallet,
          iconClassName:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
          label: "Gross revenue",
          value: formatCurrency(analytics.grossRevenue),
          description: "Paid sales before commission",
          icon: DollarSign,
          iconClassName: "bg-primary/10 text-primary",
        },
        {
          label: "Platform commission",
          value: formatCurrency(analytics.commission),
          description: "Fees deducted from your sales",
          icon: Percent,
          iconClassName:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
          label: "Paid sales",
          value: analytics.sales.toLocaleString(),
          description: "Orders included in earnings",
          icon: ShoppingBag,
          iconClassName: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Earnings</h2>
        <p className="text-muted-foreground">
          See how much you earn per sale, track commissions, and review your
          monthly payout trend.
        </p>
      </div>

      {loading ? (
        <EarningsSkeleton />
      ) : error || !analytics ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load earnings</AlertTitle>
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

          <Card>
            <CardHeader>
              <CardTitle>
                <h3>Earnings trend</h3>
              </CardTitle>
              <CardDescription>
                Net earnings after commission for each month over the last 12
                months.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SellerEarningsChart data={analytics.monthlyChart} />
            </CardContent>
          </Card>

          {analytics.earningsHistory.length === 0 ? (
            <Empty className="border border-dashed bg-background py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Wallet aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No earnings yet</EmptyTitle>
                <EmptyDescription>
                  Once a buyer pays for one of your products, the sale and your
                  net payout will be listed here.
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
                    <TableHead>Gross amount</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Net earning</TableHead>
                    <TableHead className="min-w-36">Earned</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics.earningsHistory.map((entry) => (
                    <TableRow key={`${entry.orderId}-${entry.productId}`}>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium">
                            #{shortId(entry.orderId)}
                          </span>
                          <span
                            className="max-w-36 truncate font-mono text-xs text-muted-foreground"
                            title={entry.transactionId}
                          >
                            {entry.transactionId || "—"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <Link
                          href={`/products/${entry.productId}`}
                          className="line-clamp-2 max-w-64 font-medium hover:underline"
                          title={entry.productName}
                        >
                          {entry.productName || "Product"}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(entry.grossAmount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col gap-0.5">
                          <span>
                            {formatCurrency(entry.platformCommission)}
                          </span>
                          <span className="text-xs">
                            {formatCommissionRate(entry.commissionRate)} rate
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(entry.sellerEarning)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDateTime(entry.earnedAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-t px-4 py-3 text-xs text-muted-foreground">
                Showing {analytics.earningsHistory.length} of {analytics.sales}{" "}
                paid {analytics.sales === 1 ? "sale" : "sales"}
                {analytics.sales > analytics.earningsHistory.length
                  ? " (most recent shown)"
                  : ""}
                .
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
