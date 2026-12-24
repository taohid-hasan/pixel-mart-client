"use client";

import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { SectionEmpty, SectionError } from "@/components/home/section-feedback";
import { Button } from "@/components/ui/button";
import { usePublicList } from "@/hooks/use-public-list";
import {
  getFeaturedProducts,
  getRecentProducts,
  getTrendingProducts,
} from "@/lib/api";
import type { PublicProduct } from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";

export type ProductSectionKind = "featured" | "trending" | "recent";

interface ProductSectionConfig {
  title: string;
  description: string;
  limit: number;
  gridClassName: string;
  loader: () => Promise<PublicProduct[]>;
  viewAllHref: string;
  emptyTitle: string;
  emptyDescription: string;
  errorTitle: string;
  errorMessage: string;
}

const PRODUCT_SECTIONS: Record<ProductSectionKind, ProductSectionConfig> = {
  featured: {
    title: "Featured products",
    description:
      "Hand-picked digital assets from the PixelMart community, ready for your next project.",
    limit: 6,
    gridClassName: "sm:grid-cols-2 lg:grid-cols-3",
    loader: () => getFeaturedProducts(6),
    viewAllHref: "/explore",
    emptyTitle: "No featured products yet",
    emptyDescription:
      "Our team is still picking standout assets. Explore the full catalog to see what is available now.",
    errorTitle: "Could not load featured products",
    errorMessage: "We could not load featured products. Please try again.",
  },
  trending: {
    title: "Trending now",
    description:
      "The products buyers are picking up most this week, ranked by sales and ratings.",
    limit: 6,
    gridClassName: "sm:grid-cols-2 lg:grid-cols-3",
    loader: () => getTrendingProducts(6),
    viewAllHref: "/explore",
    emptyTitle: "Nothing trending yet",
    emptyDescription:
      "Trending products will show up here as buyers start purchasing and reviewing them.",
    errorTitle: "Could not load trending products",
    errorMessage: "We could not load trending products. Please try again.",
  },
  recent: {
    title: "Recently added",
    description:
      "Fresh drops from PixelMart creators, added to the catalog just moments ago.",
    limit: 8,
    gridClassName: "sm:grid-cols-2 lg:grid-cols-4",
    loader: () => getRecentProducts(8),
    viewAllHref: "/explore",
    emptyTitle: "No recent products yet",
    emptyDescription:
      "Newly approved products will appear here as soon as creators publish them.",
    errorTitle: "Could not load recent products",
    errorMessage: "We could not load recent products. Please try again.",
  },
};

interface HomeProductSectionProps {
  kind: ProductSectionKind;
}

export function HomeProductSection({ kind }: HomeProductSectionProps) {
  const config = PRODUCT_SECTIONS[kind];
  const { data: products, loading, error, retry } = usePublicList(
    config.loader,
    config.errorMessage,
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2>{config.title}</h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            {config.description}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          render={<Link href={config.viewAllHref} />}
        >
          View all
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>

      {error ? (
        <SectionError
          title={config.errorTitle}
          message={error}
          onRetry={retry}
        />
      ) : loading ? (
        <div
          className={cn("grid gap-4", config.gridClassName)}
          aria-busy="true"
          aria-label={`Loading ${config.title.toLowerCase()}`}
        >
          {Array.from({ length: config.limit }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <SectionEmpty
          icon={Package}
          title={config.emptyTitle}
          description={config.emptyDescription}
        />
      ) : (
        <div className={cn("grid gap-4", config.gridClassName)}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
