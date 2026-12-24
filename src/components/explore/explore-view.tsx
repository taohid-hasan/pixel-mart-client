"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  PackageSearch,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ExploreFilters } from "@/components/explore/explore-filters";
import {
  FILE_TYPE_VALUES,
  getFileTypeLabel,
  isPublicProductSort,
  PAGE_SIZE,
  SORT_OPTIONS,
} from "@/components/explore/explore-options";
import { ExplorePagination } from "@/components/explore/explore-pagination";
import { ProductCard } from "@/components/products/product-card";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, browsePublicProducts, getActiveCategories } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type {
  PublicCategory,
  PublicProduct,
  PublicProductListMeta,
  PublicProductSort,
} from "@/lib/marketplace-types";

const DEFAULT_META: PublicProductListMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

type ParamUpdates = Record<string, string | number | null | undefined>;

interface UpdateOptions {
  resetPage?: boolean;
  mode?: "push" | "replace";
  scroll?: boolean;
}

function parsePriceParam(raw: string | null): number | undefined {
  if (raw === null) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return undefined;
  return value;
}

function parsePriceInput(raw: string): { valid: boolean; value?: number } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true };
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return { valid: false };
  return { valid: true, value };
}

function parseRatingParam(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 5) return undefined;
  return value;
}

function parsePageParam(raw: string | null): number {
  if (!raw) return 1;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) return 1;
  return value;
}

function parseSortParam(raw: string | null): PublicProductSort {
  return isPublicProductSort(raw) ? raw : "newest";
}

function parseFileTypeParam(raw: string | null): string {
  if (!raw) return "";
  const normalized = raw.trim().toLowerCase().replace(/^\./, "");
  return FILE_TYPE_VALUES.has(normalized) ? normalized : "";
}

function formatPriceRange(
  minPrice: number | undefined,
  maxPrice: number | undefined,
) {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`;
  }
  if (minPrice !== undefined) return `From ${formatCurrency(minPrice)}`;
  if (maxPrice !== undefined) return `Up to ${formatCurrency(maxPrice)}`;
  return "";
}

function ActiveFilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge variant="secondary" className="h-6 gap-1 pr-1 text-xs font-medium">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter: ${label}`}
        className="flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </Badge>
  );
}

export function ExploreViewSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      aria-busy="true"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="mt-6 h-8 w-full" />
      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <Skeleton className="hidden h-96 w-64 shrink-0 lg:block" />
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ExploreView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = (searchParams.get("q") ?? "").trim();
  const category = searchParams.get("category")?.trim() ?? "";
  const minPrice = parsePriceParam(searchParams.get("minPrice"));
  const maxPrice = parsePriceParam(searchParams.get("maxPrice"));
  const rating = parseRatingParam(searchParams.get("rating"));
  const fileType = parseFileTypeParam(searchParams.get("fileType"));
  const sort = parseSortParam(searchParams.get("sort"));
  const page = parsePageParam(searchParams.get("page"));

  const minPriceParam = minPrice !== undefined ? String(minPrice) : "";
  const maxPriceParam = maxPrice !== undefined ? String(maxPrice) : "";

  const [searchInput, setSearchInput] = useState(q);
  const [minPriceInput, setMinPriceInput] = useState(minPriceParam);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPriceParam);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [meta, setMeta] = useState<PublicProductListMeta>(DEFAULT_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [categoriesAttempt, setCategoriesAttempt] = useState(0);

  const updateParams = useCallback(
    (updates: ParamUpdates, options: UpdateOptions = {}) => {
      const { resetPage = true, mode = "push", scroll = false } = options;
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }
      if (resetPage) params.delete("page");
      const queryString = params.toString();
      const href = queryString ? `${pathname}?${queryString}` : pathname;
      if (mode === "replace") {
        router.replace(href, { scroll });
      } else {
        router.push(href, { scroll });
      }
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    setMinPriceInput(minPriceParam);
  }, [minPriceParam]);

  useEffect(() => {
    setMaxPriceInput(maxPriceParam);
  }, [maxPriceParam]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === q) return;
      updateParams(
        { q: trimmed || null },
        { resetPage: true, mode: "replace" },
      );
    }, 350);
    return () => clearTimeout(timeout);
  }, [q, searchInput, updateParams]);

  const minPriceDraft = parsePriceInput(minPriceInput);
  const maxPriceDraft = parsePriceInput(maxPriceInput);
  let priceError: string | null = null;
  if (!minPriceDraft.valid || !maxPriceDraft.valid) {
    priceError = "Enter a valid price of 0 or more.";
  } else if (
    minPriceDraft.value !== undefined &&
    maxPriceDraft.value !== undefined &&
    minPriceDraft.value > maxPriceDraft.value
  ) {
    priceError = "Minimum price cannot exceed maximum price.";
  }

  const nextMinPrice =
    minPriceDraft.value !== undefined ? String(minPriceDraft.value) : "";
  const nextMaxPrice =
    maxPriceDraft.value !== undefined ? String(maxPriceDraft.value) : "";

  useEffect(() => {
    if (priceError) return;
    if (nextMinPrice === minPriceParam && nextMaxPrice === maxPriceParam) {
      return;
    }
    const timeout = setTimeout(() => {
      updateParams(
        {
          minPrice: nextMinPrice || null,
          maxPrice: nextMaxPrice || null,
        },
        { resetPage: true, mode: "replace" },
      );
    }, 450);
    return () => clearTimeout(timeout);
  }, [
    maxPriceParam,
    minPriceParam,
    nextMaxPrice,
    nextMinPrice,
    priceError,
    updateParams,
  ]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    browsePublicProducts({
      q: q || undefined,
      category: category || undefined,
      minPrice,
      maxPrice,
      rating,
      fileType: fileType || undefined,
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then((result) => {
        if (cancelled) return;
        setProducts(result.items);
        setMeta(result.meta);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setProducts([]);
        setMeta({ ...DEFAULT_META, page, limit: PAGE_SIZE });
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load products. Please try again.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, fileType, maxPrice, minPrice, page, q, rating, refreshKey, sort]);

  useEffect(() => {
    if (loading || error || meta.total === 0) return;
    if (page > meta.totalPages && meta.totalPages >= 1) {
      updateParams(
        { page: meta.totalPages > 1 ? meta.totalPages : null },
        { resetPage: false, mode: "replace" },
      );
    }
  }, [error, loading, meta.total, meta.totalPages, page, updateParams]);

  useEffect(() => {
    let cancelled = false;
    setCategoriesLoading(true);
    setCategoriesError(null);

    getActiveCategories()
      .then((items) => {
        if (cancelled) return;
        setCategories(items);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCategories([]);
        setCategoriesError(
          err instanceof ApiError
            ? err.message
            : "Could not load categories.",
        );
      })
      .finally(() => {
        if (cancelled) return;
        setCategoriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoriesAttempt]);

  function clearSearch() {
    setSearchInput("");
    if (q) {
      updateParams({ q: null }, { resetPage: true, mode: "replace" });
    }
  }

  function clearPrice() {
    setMinPriceInput("");
    setMaxPriceInput("");
    updateParams(
      { minPrice: null, maxPrice: null },
      { resetPage: true, mode: "push" },
    );
  }

  function clearFilters() {
    setMinPriceInput("");
    setMaxPriceInput("");
    updateParams(
      {
        category: null,
        minPrice: null,
        maxPrice: null,
        rating: null,
        fileType: null,
      },
      { resetPage: true, mode: "push" },
    );
  }

  function clearAll() {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    updateParams(
      {
        q: null,
        category: null,
        minPrice: null,
        maxPrice: null,
        rating: null,
        fileType: null,
      },
      { resetPage: true, mode: "push" },
    );
  }

  const hasActiveFilters = Boolean(
    category ||
      minPrice !== undefined ||
      maxPrice !== undefined ||
      rating !== undefined ||
      fileType,
  );
  const hasAnyQuery = Boolean(q || hasActiveFilters);
  const hasActiveChips = Boolean(q) || hasActiveFilters;

  let activeFilterCount = 0;
  if (category) activeFilterCount += 1;
  if (minPrice !== undefined || maxPrice !== undefined) activeFilterCount += 1;
  if (rating !== undefined) activeFilterCount += 1;
  if (fileType) activeFilterCount += 1;

  const selectedCategoryName = category
    ? categories.find((item) => item.slug === category)?.name ??
      category.replace(/-/g, " ")
    : "";
  const priceChipLabel = formatPriceRange(minPrice, maxPrice);
  const startIndex =
    meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endIndex = Math.min(meta.page * meta.limit, meta.total);
  const summaryText =
    meta.total === 0
      ? "0 products found"
      : `Showing ${startIndex}–${endIndex} of ${meta.total} ${
          meta.total === 1 ? "product" : "products"
        }`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-3xl">Explore digital assets</h1>
        <p className="text-sm text-muted-foreground">
          Find UI kits, icons, templates, and more from independent creators.
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="explore-search" className="sr-only">
            Search products, creators, or tags
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="explore-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search products, creators, or tags..."
            autoComplete="off"
            className="pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="lg:hidden"
            aria-haspopup="dialog"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filters
            {activeFilterCount > 0 ? (
              <Badge
                variant="secondary"
                className="h-5 min-w-5 justify-center px-1.5"
              >
                {activeFilterCount}
              </Badge>
            ) : null}
          </Button>
          <Select
            value={sort}
            onValueChange={(value) =>
              updateParams(
                {
                  sort:
                    typeof value === "string" &&
                    isPublicProductSort(value) &&
                    value !== "newest"
                      ? value
                      : null,
                },
                { resetPage: true, mode: "push" },
              )
            }
          >
            <SelectTrigger
              className="w-full min-w-40 sm:w-48"
              aria-label="Sort products"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden w-64 shrink-0 lg:block">
          <Card className="sticky top-20 gap-0 py-0">
            <CardHeader className="border-b px-4 py-4">
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <ExploreFilters
                idPrefix="desktop"
                categories={categories}
                categoriesLoading={categoriesLoading}
                categoriesError={categoriesError}
                onRetryCategories={() =>
                  setCategoriesAttempt((value) => value + 1)
                }
                category={category}
                onCategoryChange={(value) =>
                  updateParams(
                    { category: value || null },
                    { resetPage: true, mode: "push" },
                  )
                }
                minPriceInput={minPriceInput}
                maxPriceInput={maxPriceInput}
                onMinPriceChange={setMinPriceInput}
                onMaxPriceChange={setMaxPriceInput}
                priceError={priceError}
                rating={rating}
                onRatingChange={(value) =>
                  updateParams(
                    { rating: value ?? null },
                    { resetPage: true, mode: "push" },
                  )
                }
                fileType={fileType}
                onFileTypeChange={(value) =>
                  updateParams(
                    { fileType: value || null },
                    { resetPage: true, mode: "push" },
                  )
                }
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
              />
            </CardContent>
          </Card>
        </aside>

        <section className="min-w-0 flex-1" aria-label="Product results">
          <div className="mb-4 flex flex-col gap-3">
            <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
              {loading ? (
                <Skeleton className="h-4 w-40" />
              ) : error ? (
                <span />
              ) : (
                <p
                  className="text-sm text-muted-foreground"
                  role="status"
                  aria-live="polite"
                >
                  {summaryText}
                </p>
              )}
              {hasActiveChips ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={clearAll}
                >
                  <X aria-hidden="true" />
                  Clear all
                </Button>
              ) : null}
            </div>

            {hasActiveChips ? (
              <div className="flex flex-wrap items-center gap-2">
                {q ? (
                  <ActiveFilterChip
                    label={`Search: ${q}`}
                    onRemove={clearSearch}
                  />
                ) : null}
                {category ? (
                  <ActiveFilterChip
                    label={`Category: ${selectedCategoryName}`}
                    onRemove={() =>
                      updateParams(
                        { category: null },
                        { resetPage: true, mode: "push" },
                      )
                    }
                  />
                ) : null}
                {priceChipLabel ? (
                  <ActiveFilterChip
                    label={`Price: ${priceChipLabel}`}
                    onRemove={clearPrice}
                  />
                ) : null}
                {rating !== undefined ? (
                  <ActiveFilterChip
                    label={`Rating: ${rating}+ stars`}
                    onRemove={() =>
                      updateParams(
                        { rating: null },
                        { resetPage: true, mode: "push" },
                      )
                    }
                  />
                ) : null}
                {fileType ? (
                  <ActiveFilterChip
                    label={`File: ${getFileTypeLabel(fileType)}`}
                    onRemove={() =>
                      updateParams(
                        { fileType: null },
                        { resetPage: true, mode: "push" },
                      )
                    }
                  />
                ) : null}
              </div>
            ) : null}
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
            <div
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
              aria-busy="true"
              aria-label="Loading products"
            >
              {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <Empty className="border border-dashed bg-background py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PackageSearch aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>
                  {hasAnyQuery
                    ? "No products found"
                    : "No products available yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {hasAnyQuery
                    ? "We couldn't find products matching your search and filters. Try broadening your search or clearing a filter."
                    : "There are no products in the catalog right now. Check back soon or refresh the page."}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                {hasAnyQuery ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearAll}
                  >
                    <RotateCcw aria-hidden="true" />
                    Clear search and filters
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRefreshKey((value) => value + 1)}
                  >
                    <RefreshCw aria-hidden="true" />
                    Refresh
                  </Button>
                )}
              </EmptyContent>
            </Empty>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <ExplorePagination page={page} totalPages={meta.totalPages} />
            </>
          )}
        </section>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left">
          <SheetHeader className="border-b">
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>
              Narrow down products by category, price, rating, and file type.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4">
            <ExploreFilters
              idPrefix="mobile"
              categories={categories}
              categoriesLoading={categoriesLoading}
              categoriesError={categoriesError}
              onRetryCategories={() =>
                setCategoriesAttempt((value) => value + 1)
              }
              category={category}
              onCategoryChange={(value) =>
                updateParams(
                  { category: value || null },
                  { resetPage: true, mode: "push" },
                )
              }
              minPriceInput={minPriceInput}
              maxPriceInput={maxPriceInput}
              onMinPriceChange={setMinPriceInput}
              onMaxPriceChange={setMaxPriceInput}
              priceError={priceError}
              rating={rating}
              onRatingChange={(value) =>
                updateParams(
                  { rating: value ?? null },
                  { resetPage: true, mode: "push" },
                )
              }
              fileType={fileType}
              onFileTypeChange={(value) =>
                updateParams(
                  { fileType: value || null },
                  { resetPage: true, mode: "push" },
                )
              }
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          </div>
          <SheetFooter className="border-t">
            <Button
              type="button"
              className="w-full"
              onClick={() => setFiltersOpen(false)}
            >
              Show results
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
