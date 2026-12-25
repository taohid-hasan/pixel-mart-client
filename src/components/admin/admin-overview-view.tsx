"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  ClipboardList,
  Package,
  PackageCheck,
  ReceiptText,
  RefreshCw,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  AdminCategoryChart,
  AdminRegistrationsChart,
  AdminRevenueChart,
} from "@/components/admin/admin-charts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApiError,
  getAdminAnalytics,
  type AdminAnalytics,
} from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AdminStat {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconClassName?: string;
}

function AdminStatGrid({ stats }: { stats: AdminStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  {stat.label}
                </span>
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    stat.iconClassName ?? "bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <CardTitle>
                <span className="text-2xl font-semibold break-words">
                  {stat.value}
                </span>
              </CardTitle>
              <CardDescription>{stat.description}</CardDescription>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading admin overview"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="size-9 rounded-lg" />
              </div>
              <Skeleton className="mt-2 h-7 w-28" />
              <Skeleton className="h-3 w-40" />
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3.5 w-64" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-72 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3.5 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-72 w-full rounded-lg" />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3.5 w-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-40 rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminOverviewView() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminAnalytics({ months: 12 });
      setAnalytics(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load the admin overview. Please try again.",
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

  const stats: AdminStat[] = analytics
    ? [
        {
          label: "Total users",
          value: analytics.users.toLocaleString(),
          description: `${analytics.buyers.toLocaleString()} buyers · ${analytics.sellers.toLocaleString()} sellers · ${analytics.admins.toLocaleString()} admins${
            analytics.blockedUsers > 0
              ? ` · ${analytics.blockedUsers.toLocaleString()} blocked`
              : ""
          }`,
          icon: Users,
          iconClassName: "bg-primary/10 text-primary",
        },
        {
          label: "Products",
          value: analytics.products.toLocaleString(),
          description: `${analytics.productCounts.approved.toLocaleString()} approved · ${analytics.pending.toLocaleString()} pending review`,
          icon: Package,
          iconClassName: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        },
        {
          label: "Paid orders",
          value: analytics.orders.toLocaleString(),
          description: "Completed payments across all sellers",
          icon: ReceiptText,
          iconClassName:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
          label: "Platform commission",
          value: formatCurrency(analytics.platformCommission),
          description: `From ${formatCurrency(analytics.revenue)} gross revenue`,
          icon: Wallet,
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
          Track users, product listings, paid orders, and platform commission
          across PixelMart.
        </p>
      </div>

      {loading ? (
        <OverviewSkeleton />
      ) : error || !analytics ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load overview</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error ?? "Could not load admin analytics."}</span>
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
          <AdminStatGrid stats={stats} />

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h3>Revenue &amp; commission</h3>
                </CardTitle>
                <CardDescription>
                  Monthly gross revenue, platform commission, and seller
                  earnings from paid orders over the last 12 months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminRevenueChart data={analytics.monthlyRevenue} />
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h3>New registrations</h3>
                </CardTitle>
                <CardDescription>
                  New user accounts created each month over the last 12
                  months.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminRegistrationsChart data={analytics.registrations} />
              </CardContent>
            </Card>
          </div>

          <Card className="h-full">
            <CardHeader>
              <CardTitle>
                <h3>Products by category</h3>
              </CardTitle>
              <CardDescription>
                Active (non-archived) listings grouped by category, compared
                with approved products.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminCategoryChart data={analytics.categoryDistribution} />
            </CardContent>
          </Card>

          <section className="flex flex-col gap-3">
            <h3>Management</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="h-full">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Users className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>
                    <h4>Users</h4>
                  </CardTitle>
                  <CardDescription>
                    Search accounts, update roles, and block or unblock user
                    access.
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button
                    variant="outline"
                    render={<Link href="/admin/users" />}
                  >
                    Manage users
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>

              <Card className="h-full">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ClipboardList className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>
                    <h4>Seller Applications</h4>
                  </CardTitle>
                  <CardDescription>
                    Approve or reject requests from buyers who want to sell.
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button
                    variant="outline"
                    render={<Link href="/admin/applications" />}
                  >
                    Review applications
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>

              <Card className="h-full">
                <CardHeader>
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PackageCheck className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>
                    <h4>Product Approvals</h4>
                  </CardTitle>
                  <CardDescription>
                    Moderate new and updated seller products
                    {analytics.pending > 0
                      ? ` — ${analytics.pending.toLocaleString()} pending review.`
                      : "."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button
                    variant="outline"
                    render={<Link href="/admin/products" />}
                  >
                    Moderate products
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>

          <p className="text-xs text-muted-foreground">
            Analytics reflect paid orders only.
          </p>
        </>
      )}
    </div>
  );
}
