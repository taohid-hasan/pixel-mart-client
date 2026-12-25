"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  MessageSquare,
  Package,
  Receipt,
  RefreshCw,
  ShoppingBag,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { OrderDetailsDialog } from "@/components/buyer/order-details-dialog";
import { OrderStatusBadge } from "@/components/buyer/order-status-badge";
import { useAuth } from "@/components/providers/auth-provider";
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
import { ApiError, getMyReviews, getOrders } from "@/lib/api";
import {
  collectPurchasedProducts,
  isPaidOrderStatus,
  type PurchasedProduct,
} from "@/lib/buyer";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Order, ProductReview } from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";

interface StatCard {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
}

const QUICK_LINKS: Array<{
  href: string;
  title: string;
  description: string;
  action: string;
  icon: LucideIcon;
}> = [
  {
    href: "/dashboard/buyer/purchases",
    title: "My Purchases",
    description:
      "Open your purchases table to view order details and download paid items.",
    action: "View purchases",
    icon: Package,
  },
  {
    href: "/dashboard/buyer/reviews",
    title: "My Reviews",
    description:
      "Write reviews for products you bought and edit or delete your existing reviews.",
    action: "Manage reviews",
    icon: MessageSquare,
  },
  {
    href: "/dashboard/buyer/profile",
    title: "Profile",
    description:
      "Keep your name, photo, phone number, and bio up to date.",
    action: "Edit profile",
    icon: UserRound,
  },
];

function shortOrderId(id: string) {
  return id.length > 8 ? id.slice(-8) : id;
}

function summarizeItems(order: Order) {
  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) return "No items";
  const first = items[0]?.name ?? "Product";
  if (items.length === 1) return first;
  return `${first} +${items.length - 1} more`;
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="size-9 rounded-lg" />
            </div>
            <Skeleton className="mt-2 h-7 w-20" />
            <Skeleton className="h-3 w-32" />
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading buyer overview"
    >
      <StatsSkeleton />

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-56" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="mt-2 h-5 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function BuyerOverviewView() {
  const { user } = useAuth();
  const userId = user?.id ?? "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [purchased, setPurchased] = useState<PurchasedProduct[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getOrders({ page: 1, limit: 100 });
      const purchasedProducts = collectPurchasedProducts(result.items);
      const myReviews = await getMyReviews(
        userId,
        purchasedProducts.map((product) => product.productId),
      );
      setOrders(result.items);
      setTotalOrders(result.meta.total);
      setPurchased(purchasedProducts);
      setReviews(myReviews);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your overview. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    void loadOverview().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadOverview, refreshKey]);

  const paidOrders = orders.filter((order) => isPaidOrderStatus(order.status));
  const totalSpent = paidOrders.reduce(
    (sum, order) => sum + (Number(order.finalAmount) || 0),
    0,
  );
  const recentOrders = orders.slice(0, 5);

  const stats: StatCard[] = [
    {
      label: "Total orders",
      value: String(totalOrders),
      description: "All orders placed on your account",
      icon: ShoppingBag,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      label: "Paid orders",
      value: String(paidOrders.length),
      description: "Orders ready for download",
      icon: Receipt,
      iconClassName:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Purchased products",
      value: String(purchased.length),
      description: "Unique products in your library",
      icon: Package,
      iconClassName:
        "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      label: "Total spent",
      value: formatCurrency(totalSpent),
      description: "Across your paid orders",
      icon: Wallet,
      iconClassName:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Overview</h2>
        <p className="text-muted-foreground">
          {user?.name
            ? `Welcome back, ${user.name}. `
            : "Welcome back. "}
          Track your orders, downloads, and reviews from one place.
        </p>
      </div>

      {loading ? (
        <OverviewSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load overview</AlertTitle>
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
      ) : (
        <>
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
                          stat.iconClassName,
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

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <CardTitle>
                    <h3>Recent purchases</h3>
                  </CardTitle>
                  <CardDescription>
                    Your latest orders and their payment status.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href="/dashboard/buyer/purchases" />}
                >
                  View all
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 py-10 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Package className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3>No purchases yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Explore digital products and your orders will show up
                      here.
                    </p>
                  </div>
                  <Button size="sm" render={<Link href="/explore" />}>
                    Explore products
                  </Button>
                </div>
              ) : (
                <ul className="flex flex-col divide-y">
                  {recentOrders.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          #{shortOrderId(order.id)}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {summarizeItems(order)} ·{" "}
                          {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-3">
                        <span className="text-sm font-medium">
                          {formatCurrency(order.finalAmount)}
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          <Eye aria-hidden="true" />
                          Details
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon;
              const description =
                link.href === "/dashboard/buyer/reviews"
                  ? `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"} shared. ${link.description}`
                  : link.description;
              return (
                <Card key={link.href} className="h-full">
                  <CardHeader>
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle>
                      <h3>{link.title}</h3>
                    </CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <Button
                      variant="outline"
                      render={<Link href={link.href} />}
                    >
                      {link.action}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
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
