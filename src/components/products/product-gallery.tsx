"use client";

import { useMemo, useState } from "react";
import { ImageOff, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PublicProduct } from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  product: PublicProduct;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const images = useMemo(() => {
    const sources = [product.thumbnail, ...(product.previewImages ?? [])];
    const unique = sources
      .map((source) => (typeof source === "string" ? source.trim() : ""))
      .filter((source) => source.length > 0);
    return Array.from(new Set(unique));
  }, [product.previewImages, product.thumbnail]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex =
    images.length > 0 ? Math.min(selectedIndex, images.length - 1) : 0;
  const activeImage = images[safeIndex];

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(
          ((product.price - (product.discountPrice as number)) /
            product.price) *
            100,
        )
      : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-muted">
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={activeImage}
            src={activeImage}
            alt={`${product.name} preview ${safeIndex + 1}`}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="text-sm">No preview available</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {product.category?.name ? (
              <Badge
                variant="secondary"
                className="bg-background/90 text-foreground backdrop-blur"
              >
                {product.category.name}
              </Badge>
            ) : null}
            {product.isFeatured ? (
              <Badge className="gap-1">
                <Star className="size-3 fill-current" aria-hidden="true" />
                Featured
              </Badge>
            ) : null}
          </div>
          {discountPercent > 0 ? (
            <Badge>-{discountPercent}%</Badge>
          ) : null}
        </div>

        {images.length > 1 ? (
          <span className="absolute right-3 bottom-3 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium text-foreground backdrop-blur">
            {safeIndex + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul
          className="grid grid-cols-4 gap-2 sm:grid-cols-5"
          aria-label={`${product.name} image gallery`}
        >
          {images.map((image, index) => (
            <li key={image}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-current={index === safeIndex ? "true" : undefined}
                className={cn(
                  "aspect-[16/10] w-full overflow-hidden rounded-lg border bg-muted outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/50",
                  index === safeIndex
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "opacity-80 hover:opacity-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
