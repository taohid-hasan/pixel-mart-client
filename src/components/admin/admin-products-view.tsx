"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
  XCircle,
} from "lucide-react";
import { ProductStatusBadge } from "@/components/seller/product-status-badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  ApiError,
  approveAdminProduct,
  archiveAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  rejectAdminProduct,
  type AdminProduct,
  type AdminProductListMeta,
  type AdminProductStatus,
} from "@/lib/api";
import { formatBytes, formatCurrency, formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
];

function getSellerName(product: AdminProduct) {
  const creator = product.creator;
  return (
    creator?.storeName?.trim() ||
    creator?.name?.trim() ||
    creator?.email?.trim() ||
    "Unknown seller"
  );
}

function getSellerContact(product: AdminProduct) {
  const creator = product.creator;
  if (!creator) return "";
  return [creator.name?.trim(), creator.email?.trim()]
    .filter((value, index, array) => Boolean(value) && array.indexOf(value) === index)
    .join(" · ");
}

function ProductsSkeleton() {
  return (
    <div
      className="grid gap-4 xl:grid-cols-2"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Skeleton className="size-20 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <Skeleton className="h-5 w-48 max-w-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-24 w-full rounded-lg" />
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Skeleton className="h-7 w-24 rounded-lg" />
              <Skeleton className="h-7 w-24 rounded-lg" />
              <Skeleton className="h-7 w-24 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AdminProductsView() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [meta, setMeta] = useState<AdminProductListMeta>({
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

  const [approveTarget, setApproveTarget] = useState<AdminProduct | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<AdminProduct | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminProduct | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [saving, setSaving] = useState(false);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminProducts({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as AdminProductStatus),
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

      setProducts(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load products for moderation. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts, refreshKey]);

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

  function applyProductUpdate(updated: AdminProduct) {
    const matchesStatus =
      statusFilter === "all" || statusFilter === updated.status;
    if (matchesStatus) {
      setProducts((previous) =>
        previous.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
    } else {
      setRefreshKey((value) => value + 1);
    }
  }

  function openReject(product: AdminProduct) {
    setRejectTarget(product);
    setRejectReason("");
    setRejectError(null);
  }

  function closeReject() {
    if (saving) return;
    setRejectTarget(null);
    setRejectReason("");
    setRejectError(null);
  }

  async function handleApprove() {
    const target = approveTarget;
    if (!target || saving) return;
    setSaving(true);
    try {
      const updated = await approveAdminProduct(target.id);
      const wasArchived = target.status === "archived";
      setApproveTarget(null);
      applyProductUpdate(updated);
      toast.add({
        title: wasArchived ? "Product restored" : "Product approved",
        description: wasArchived
          ? `"${updated.name}" is approved and visible in the store again.`
          : `"${updated.name}" was approved and is now visible in the store.`,
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Could not approve product",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleRejectSubmit() {
    const target = rejectTarget;
    if (!target || saving) return;
    const trimmedReason = rejectReason.trim();
    if (trimmedReason.length < 3) {
      setRejectError(
        "Please enter a rejection reason of at least 3 characters.",
      );
      return;
    }
    if (trimmedReason.length > 500) {
      setRejectError("Rejection reason must not exceed 500 characters.");
      return;
    }

    setSaving(true);
    setRejectError(null);
    try {
      const updated = await rejectAdminProduct(target.id, trimmedReason);
      setRejectTarget(null);
      setRejectReason("");
      applyProductUpdate(updated);
      toast.add({
        title: "Product rejected",
        description: `The seller will see your rejection reason for "${updated.name}".`,
        type: "success",
      });
    } catch (err) {
      setRejectError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    const target = archiveTarget;
    if (!target || saving) return;
    setSaving(true);
    try {
      const updated = await archiveAdminProduct(target.id);
      setArchiveTarget(null);
      applyProductUpdate(updated);
      toast.add({
        title: "Product archived",
        description: `"${updated.name}" was hidden from the store.`,
        type: "success",
      });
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
      setSaving(false);
    }
  }

  async function handleDelete() {
    const target = deleteTarget;
    if (!target || saving) return;
    setSaving(true);
    try {
      await deleteAdminProduct(target.id);
      setDeleteTarget(null);
      toast.add({
        title: "Product deleted",
        description: `"${target.name}" was permanently deleted.`,
        type: "success",
      });
      setRefreshKey((value) => value + 1);
    } catch (err) {
      toast.add({
        title: "Could not delete product",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  const approveIsRestore = approveTarget?.status === "archived";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Product Approvals</h2>
        <p className="text-muted-foreground">
          Moderate seller listings. Approve products to publish them, reject
          them with a reason, archive or delete them.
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
            placeholder="Search by product name, description, or tag"
            aria-label="Search products by name, description, or tag"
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
            className="w-full sm:w-44"
            aria-label="Filter products by status"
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
        <ProductsSkeleton />
      ) : error ? (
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
      ) : products.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <Package aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters ? "No matching products" : "No products to moderate"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No products match your search and status filter. Try changing or clearing them."
                : "When sellers list products, they will appear here for review."}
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
            <h3>Products</h3>
            <Badge variant="secondary">{meta.total.toLocaleString()}</Badge>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            {products.map((product) => {
              const status = product.status;
              const canApprove = status !== "approved";
              const canReject = status === "pending" || status === "approved";
              const canArchive = status !== "archived";
              const hasDiscount =
                product.discountPrice !== null &&
                product.discountPrice !== undefined &&
                product.discountPrice < product.price;
              const sellerName = getSellerName(product);
              const sellerContact = getSellerContact(product);
              const tags = Array.isArray(product.tags)
                ? product.tags.filter(Boolean)
                : [];
              return (
                <Card key={product.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground">
                        {product.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Package className="size-6" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <CardTitle>
                            <h3 className="line-clamp-2 break-words">
                              {product.name || "Untitled product"}
                            </h3>
                          </CardTitle>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {product.isFeatured ? (
                              <Badge variant="secondary">Featured</Badge>
                            ) : null}
                            <ProductStatusBadge status={product.status} />
                          </div>
                        </div>
                        <CardDescription className="line-clamp-2">
                          {product.shortDescription ||
                            "No short description provided."}
                        </CardDescription>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                          <span>{product.category?.name || "Uncategorized"}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(product.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <dl className="grid gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Price
                        </dt>
                        <dd>
                          {hasDiscount ? (
                            <span className="flex flex-wrap items-baseline gap-2">
                              <span className="font-medium">
                                {formatCurrency(product.discountPrice ?? 0)}
                              </span>
                              <span className="text-xs text-muted-foreground line-through">
                                {formatCurrency(product.price)}
                              </span>
                            </span>
                          ) : (
                            <span className="font-medium">
                              {formatCurrency(product.price)}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          File
                        </dt>
                        <dd className="break-words">
                          <span className="uppercase">
                            {product.fileType || "file"}
                          </span>
                          {" · "}
                          {formatBytes(product.fileSize)}
                          {!product.hasProductFile ? (
                            <span className="block text-xs text-destructive">
                              No product file attached
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">
                          Seller
                        </dt>
                        <dd className="flex flex-col">
                          <span className="font-medium break-words">
                            {sellerName}
                          </span>
                          {sellerContact ? (
                            <span className="text-xs break-all text-muted-foreground">
                              {sellerContact}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Submitted
                        </dt>
                        <dd>{formatDate(product.createdAt)}</dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Reviewed
                        </dt>
                        <dd>
                          {product.reviewedAt
                            ? formatDate(product.reviewedAt)
                            : "Not yet"}
                        </dd>
                      </div>
                      {product.archivedAt ? (
                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <dt className="text-xs text-muted-foreground">
                            Archived
                          </dt>
                          <dd>{formatDate(product.archivedAt)}</dd>
                        </div>
                      ) : null}
                    </dl>

                    {tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.slice(0, 6).map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="font-normal"
                          >
                            #{tag}
                          </Badge>
                        ))}
                        {tags.length > 6 ? (
                          <Badge variant="outline" className="font-normal">
                            +{tags.length - 6} more
                          </Badge>
                        ) : null}
                      </div>
                    ) : null}

                    {product.rejectionReason ? (
                      <Alert variant="destructive">
                        <AlertTitle>Rejection reason</AlertTitle>
                        <AlertDescription className="break-words whitespace-pre-line">
                          {product.rejectionReason}
                        </AlertDescription>
                      </Alert>
                    ) : null}

                    <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
                      {canApprove ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setApproveTarget(product)}
                        >
                          <CheckCircle2 aria-hidden="true" />
                          {status === "archived" ? "Restore" : "Approve"}
                        </Button>
                      ) : null}
                      {canReject ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openReject(product)}
                        >
                          <XCircle aria-hidden="true" />
                          Reject
                        </Button>
                      ) : null}
                      {canArchive ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setArchiveTarget(product)}
                        >
                          <Archive aria-hidden="true" />
                          Archive
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteTarget(product)}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {products.length} of {meta.total.toLocaleString()}{" "}
              product{meta.total === 1 ? "" : "s"}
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

      <AlertDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open && !saving) setApproveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {approveIsRestore
                ? "Restore archived product?"
                : "Approve product?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {approveTarget
                ? approveIsRestore
                  ? `Restore "${approveTarget.name}"? It will be moved back to approved and become visible in the store again.`
                  : `Approve "${approveTarget.name}"? It will become visible in the store and any previous rejection reason will be cleared.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                void handleApprove();
              }}
            >
              {saving ? (
                <Spinner aria-hidden="true" />
              ) : (
                <CheckCircle2 aria-hidden="true" />
              )}
              {saving
                ? approveIsRestore
                  ? "Restoring..."
                  : "Approving..."
                : approveIsRestore
                  ? "Restore product"
                  : "Approve product"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) closeReject();
        }}
      >
        <DialogContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleRejectSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>Reject product</DialogTitle>
              <DialogDescription>
                {rejectTarget
                  ? `Reject "${rejectTarget.name}"? The seller will see your rejection reason on this product before they can resubmit it.`
                  : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2">
              <Label htmlFor="product-rejection-reason">
                Rejection reason
              </Label>
              <Textarea
                id="product-rejection-reason"
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value);
                  if (rejectError) setRejectError(null);
                }}
                maxLength={500}
                rows={4}
                placeholder="Explain what needs to change before this product can be approved (3–500 characters)..."
                disabled={saving}
                aria-invalid={Boolean(rejectError)}
                aria-describedby="product-rejection-reason-help"
              />
              <div
                id="product-rejection-reason-help"
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span>Required · 3–500 characters</span>
                <span>{rejectReason.trim().length}/500</span>
              </div>
            </div>

            {rejectError ? (
              <Alert variant="destructive">
                <AlertDescription>{rejectError}</AlertDescription>
              </Alert>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={closeReject}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={saving}>
                {saving ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <XCircle aria-hidden="true" />
                )}
                {saving ? "Rejecting..." : "Reject product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open && !saving) setArchiveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive product?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget
                ? `Archive "${archiveTarget.name}"? It will be hidden from the store but kept for records. You can restore it later by approving it again.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                void handleArchive();
              }}
            >
              {saving ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Archive aria-hidden="true" />
              )}
              {saving ? "Archiving..." : "Archive product"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !saving) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `Permanently delete "${deleteTarget.name}"? This action cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={saving}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
            >
              {saving ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {saving ? "Deleting..." : "Delete product"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
