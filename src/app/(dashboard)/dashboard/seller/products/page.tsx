"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { ProductStatusBadge } from "@/components/seller/product-status-badge";
import { api, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { ApiEnvelope, SellerProduct } from "@/lib/product-types";

const PAGE_SIZE = 10;

interface ProductListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [meta, setMeta] = useState<ProductListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [archiveTarget, setArchiveTarget] = useState<SellerProduct | null>(null);
  const [archiving, setArchiving] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiEnvelope<SellerProduct[]>>(
        "/seller/products",
        {
          query: {
            page,
            limit: PAGE_SIZE,
            status: statusFilter === "all" ? undefined : statusFilter,
            search: search || undefined,
          },
        },
      );
      setProducts(response.data ?? []);
      const responseMeta = (response.meta ?? {}) as Partial<ProductListMeta>;
      setMeta({
        page: responseMeta.page ?? page,
        limit: responseMeta.limit ?? PAGE_SIZE,
        total: responseMeta.total ?? response.data?.length ?? 0,
        totalPages: Math.max(1, responseMeta.totalPages ?? 1),
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    let cancelled = false;
    void loadProducts().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadProducts, refreshKey]);

  async function handleArchive() {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await api.patch<ApiEnvelope<SellerProduct>>(
        `/seller/products/${archiveTarget.id}/archive`,
      );
      toast.add({
        title: "Product archived",
        description: `${archiveTarget.name} is no longer listed.`,
        type: "success",
      });
      setArchiveTarget(null);
      if (page > 1 && products.length === 1) {
        setPage(page - 1);
      } else {
        setRefreshKey((value) => value + 1);
      }
    } catch (err) {
      toast.add({
        title: "Could not archive product",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setArchiving(false);
    }
  }

  const hasFilters = statusFilter !== "all" || search !== "";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl">My Products</h2>
          <p className="text-muted-foreground">
            Manage your products, track approval status, and fix rejected
            listings.
          </p>
        </div>
        <Button render={<Link href="/dashboard/seller/products/add" />}>
          <Plus aria-hidden="true" />
          Add Product
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search products by name or description..."
            className="pl-8"
            aria-label="Search products"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter((value as string) ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load products</AlertTitle>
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
        <div className="rounded-xl border bg-background">
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-12 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-background px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Package className="size-6" aria-hidden="true" />
          </span>
          <h3>{hasFilters ? "No matching products" : "No products yet"}</h3>
          <p className="max-w-md text-sm text-muted-foreground">
            {hasFilters
              ? "Try adjusting your search or status filter to find what you're looking for."
              : "Add your first product to start selling on PixelMart. New products are reviewed by an admin before going live."}
          </p>
          {hasFilters ? (
            <Button
              variant="outline"
              onClick={() => {
                setStatusFilter("all");
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          ) : (
            <Button render={<Link href="/dashboard/seller/products/add" />}>
              <Plus aria-hidden="true" />
              Add Product
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-56">Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="min-w-36">Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const archived = product.status === "archived";
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                          {product.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <Package
                              className="size-5 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-64 truncate font-medium">
                            {product.name}
                          </p>
                          <p className="max-w-64 truncate text-xs text-muted-foreground">
                            {product.shortDescription}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {product.category.name || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {product.discountPrice !== null &&
                      product.discountPrice !== undefined ? (
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {formatCurrency(product.discountPrice)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <ProductStatusBadge status={product.status} />
                      {product.status === "rejected" &&
                      product.rejectionReason ? (
                        <p
                          className="mt-1 line-clamp-2 max-w-56 text-xs text-destructive"
                          title={product.rejectionReason}
                        >
                          {product.rejectionReason}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(product.updatedAt ?? product.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`View ${product.name}`}
                          title="View"
                          render={
                            <Link href={`/dashboard/seller/products/${product.id}`} />
                          }
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        {archived ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${product.name}`}
                            title="Archived products cannot be edited"
                            disabled
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${product.name}`}
                            title="Edit"
                            render={
                              <Link
                                href={`/dashboard/seller/products/${product.id}/edit`}
                              />
                            }
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Archive ${product.name}`}
                          title={
                            archived ? "Already archived" : "Archive product"
                          }
                          disabled={archived}
                          onClick={() => setArchiveTarget(product)}
                        >
                          <Archive aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {products.length} of {meta.total} product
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

      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open && !archiving) setArchiveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive product?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget
                ? `"${archiveTarget.name}" will be removed from public listings. This action cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={archiving}
              onClick={(event) => {
                event.preventDefault();
                void handleArchive();
              }}
            >
              {archiving ? "Archiving..." : "Archive"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
