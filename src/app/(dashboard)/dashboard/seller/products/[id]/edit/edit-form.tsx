"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductForm } from "@/components/seller/product-form";
import { api, ApiError } from "@/lib/api";
import type { ApiEnvelope, SellerProduct } from "@/lib/product-types";

export default function EditSellerProductPage() {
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
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          render={<Link href={product ? `/dashboard/seller/products/${product.id}` : "/dashboard/seller/products"} />}
        >
          <ArrowLeft aria-hidden="true" />
          {product ? "Back to Product" : "Back to My Products"}
        </Button>
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl">Edit Product</h2>
          <p className="text-muted-foreground">
            Update your product details and files.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-xl border bg-background p-6"
            >
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ))}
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
      ) : product.status === "archived" ? (
        <Alert variant="destructive">
          <AlertTitle>Product archived</AlertTitle>
          <AlertDescription>
            Archived products cannot be edited. Go back to your products list.
          </AlertDescription>
        </Alert>
      ) : (
        <ProductForm mode="edit" productId={product.id} initial={product} />
      )}
    </div>
  );
}
