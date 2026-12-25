"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Archive,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Wallet,
  XCircle,
} from "lucide-react";
import { SellerRevenueChart, SellerSalesChart } from "@/components/seller/seller-charts";
import {
  SellerStatGrid,
  SellerStatsSkeleton,
  type SellerStat,
} from "@/components/seller/seller-stat-cards";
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
import {
  ApiError,
  getSellerAnalytics,
  type SellerAnalytics,
} from "@/lib/api";
import { formatCurrency } from "@/lib/format";

function OverviewSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading seller overview"
    >
      <SellerStatsSkeleton />

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-56" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3.5 w-52" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {Array.from({ length: 3 }).map((__, row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-lg" />
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SellerOverviewView() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSellerAnalytics({ limit: 5, months: 12 });
      setAnalytics(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your seller overview. Please try again.",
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
          label: "Gross revenue",
          value: formatCurrency(analytics.grossRevenue),
          description: "Paid sales before platform commission",
          icon: DollarSign,
          iconClassName: "bg-primary/10 text-primary",
        },
        {
          label: "Net earnings",
          value: formatCurrency(analytics.earnings),
          description: "Your payout after commission",
          icon: Wallet,
          iconClassName:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
          label: "Total sales",
          value: analytics.sales.toLocaleString(),
          description: "Paid units across your listings",
          icon: ShoppingBag,
          iconClassName: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        },
        {
          label: "Average rating",
          value:
            analytics.reviewCount > 0
              ? `${analytics.averageRating.toFixed(1)} / 5`
              : "No ratings",
          description: `${analytics.reviewCount} ${
            analytics.reviewCount === 1 ? "review" : "reviews"
          } from buyers`,
          icon: Star,
          iconClassName:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Overview</h2>
        <p className="text-muted-foreground">
          Track your sales, earnings, product performance, and customer ratings
          at a glance.
        </p>
      </div>

      {loading ? (
        <OverviewSkeleton />
      ) : error || !analytics ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load overview</AlertTitle>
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

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h3>Revenue &amp; earnings</h3>
                </CardTitle>
                <CardDescription>
                  Monthly paid revenue and net earnings over the last 12
                  months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SellerRevenueChart data={analytics.monthlyChart} />
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h3>Monthly sales</h3>
                </CardTitle>
                <CardDescription>
                  Paid units sold each month across all of your products.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SellerSalesChart data={analytics.monthlyChart} />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card className="h-full">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <CardTitle>
                      <h3>Best sellers</h3>
                    </CardTitle>
                    <CardDescription>
                      Your top products ranked by paid sales.
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/seller/sales" />}
                  >
                    View sales
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {analytics.bestSellers.length === 0 ? (
                  <Empty className="border border-dashed bg-muted/20 py-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Package aria-hidden="true" />
                      </EmptyMedia>
                      <EmptyTitle>No sales yet</EmptyTitle>
                      <EmptyDescription>
                        When buyers purchase your products, your best sellers
                        will be ranked here.
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button
                        variant="outline"
                        size="sm"
                        render={<Link href="/seller/products" />}
                      >
                        Manage products
                      </Button>
                    </EmptyContent>
                  </Empty>
                ) : (
                  <ul className="flex flex-col divide-y">
                    {analytics.bestSellers.map((item, index) => (
                      <li
                        key={item.productId}
                        className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                            {index + 1}
                          </span>
                          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">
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
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <Link
                              href={`/products/${item.productId}`}
                              className="line-clamp-1 max-w-60 text-sm font-medium hover:underline"
                            >
                              {item.name}
                            </Link>
                            <span className="text-xs text-muted-foreground">
                              {item.sales}{" "}
                              {item.sales === 1 ? "sale" : "sales"}
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 pl-9 text-xs sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0">
                          <span className="text-sm font-medium">
                            {formatCurrency(item.revenue)}
                          </span>
                          <span className="text-muted-foreground">
                            {formatCurrency(item.earnings)} earned
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h3>Catalog status</h3>
                </CardTitle>
                <CardDescription>
                  Current approval state of your product listings.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-5">
                <dl className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2
                        className="size-3.5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      Approved
                    </dt>
                    <dd className="text-xl font-semibold">
                      {analytics.productCounts.approved}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock
                        className="size-3.5 text-amber-600 dark:text-amber-400"
                        aria-hidden="true"
                      />
                      Pending
                    </dt>
                    <dd className="text-xl font-semibold">
                      {analytics.productCounts.pending}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <XCircle
                        className="size-3.5 text-destructive"
                        aria-hidden="true"
                      />
                      Rejected
                    </dt>
                    <dd className="text-xl font-semibold">
                      {analytics.productCounts.rejected}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Archive
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                      Archived
                    </dt>
                    <dd className="text-xl font-semibold">
                      {analytics.productCounts.archived}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {analytics.productCounts.total}{" "}
                    {analytics.productCounts.total === 1
                      ? "product"
                      : "products"}{" "}
                    total
                  </Badge>
                  {analytics.productCounts.pending > 0 ? (
                    <Badge variant="outline">Awaiting review</Badge>
                  ) : null}
                </div>

                <div className="mt-auto flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/seller/products" />}
                  >
                    Manage products
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href="/seller/reviews" />}
                  >
                    View reviews
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">
            Analytics reflect paid orders only.
          </p>
        </>
      )}
    </div>
  );
}
