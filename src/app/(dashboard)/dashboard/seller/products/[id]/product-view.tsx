"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Pencil,
  RefreshCw,
  Tag,
} from "lucide-react";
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
import { ProductStatusBadge } from "@/components/seller/product-status-badge";
import { api, ApiError } from "@/lib/api";
import {
  formatBytes,
  formatCurrency,
  formatDateTime,
} from "@/lib/format";
import type { ApiEnvelope, SellerProduct } from "@/lib/product-types";

export default function SellerProductViewPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiEnvelope<SellerProduct>>(
        `/seller/products/${id}`,
      );
      setProduct(response.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load the product. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          render={<Link href="/dashboard/seller/products" />}
        >
          <ArrowLeft aria-hidden="true" />
          Back to My Products
        </Button>
        {product && product.status !== "archived" ? (
          <Button
            render={<Link href={`/dashboard/seller/products/${product.id}/edit`} />}
          >
            <Pencil aria-hidden="true" />
            Edit Product
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-4 w-40" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row">
              <Skeleton className="h-40 w-full sm:w-64" />
              <div className="flex flex-1 flex-col gap-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : error || !product ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load product</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error ?? "Product not found."}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => void loadProduct()}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-6">
          {product.status === "rejected" ? (
            <Alert variant="destructive">
              <AlertTitle>Rejected</AlertTitle>
              <AlertDescription>
                {product.rejectionReason ||
                  "This product was rejected by an admin. Edit the product and resubmit."}
              </AlertDescription>
            </Alert>
          ) : null}
          {product.status === "archived" ? (
            <Alert>
              <AlertTitle>Archived</AlertTitle>
              <AlertDescription>
                This product was archived on{" "}
                {formatDateTime(product.archivedAt)}. Archived products are not
                publicly listed and cannot be edited.
              </AlertDescription>
            </Alert>
          ) : null}
          {product.status === "pending" ? (
            <Alert>
              <AlertTitle>Pending approval</AlertTitle>
              <AlertDescription>
                This product is awaiting admin review. You can still edit it
                while it is pending.
              </AlertDescription>
            </Alert>
          ) : null}

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <CardTitle>
                    <h2 className="truncate text-2xl">{product.name}</h2>
                  </CardTitle>
                  <CardDescription>{product.shortDescription}</CardDescription>
                </div>
                <ProductStatusBadge status={product.status} />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-6 md:flex-row">
                <div className="w-full shrink-0 overflow-hidden rounded-lg border bg-muted md:w-72">
                  {product.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center text-muted-foreground">
                      No thumbnail
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-4">
                  <div>
                    {product.discountPrice !== null &&
                    product.discountPrice !== undefined ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold">
                          {formatCurrency(product.discountPrice)}
                        </span>
                        <span className="text-sm text-muted-foreground line-through">
                          {formatCurrency(product.price)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-2xl font-semibold">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>

                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                        Category
                      </dt>
                      <dd className="font-medium">
                        {product.category.name || "—"}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                        File
                      </dt>
                      <dd className="flex items-center gap-1.5 font-medium">
                        <FileText className="size-4" aria-hidden="true" />
                        {product.hasProductFile
                          ? `${product.fileType.toUpperCase()} · ${formatBytes(product.fileSize)}`
                          : "No file"}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                        Created
                      </dt>
                      <dd className="flex items-center gap-1.5">
                        <Calendar className="size-4" aria-hidden="true" />
                        {formatDateTime(product.createdAt)}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                        Last updated
                      </dt>
                      <dd>{formatDateTime(product.updatedAt)}</dd>
                    </div>
                  </dl>

                  {product.tags.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <h3>Full description</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {product.fullDescription}
                </p>
              </div>

              {product.previewImages.length > 0 ? (
                <div className="flex flex-col gap-3">
                  <h3>Preview images</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {product.previewImages.map((url, index) => (
                      <a
                        key={`${url}-${index}`}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="overflow-hidden rounded-lg border"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`${product.name} preview ${index + 1}`}
                          className="aspect-video w-full object-cover transition-opacity hover:opacity-90"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
