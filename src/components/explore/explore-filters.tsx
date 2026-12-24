"use client";

import { RefreshCw, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  FILE_TYPE_OPTIONS,
  RATING_OPTIONS,
} from "@/components/explore/explore-options";
import type { PublicCategory } from "@/lib/marketplace-types";

interface ExploreFiltersProps {
  idPrefix: string;
  categories: PublicCategory[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  onRetryCategories: () => void;
  category: string;
  onCategoryChange: (value: string) => void;
  minPriceInput: string;
  maxPriceInput: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  priceError: string | null;
  rating: number | undefined;
  onRatingChange: (value: number | undefined) => void;
  fileType: string;
  onFileTypeChange: (value: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function ExploreFilters({
  idPrefix,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  category,
  onCategoryChange,
  minPriceInput,
  maxPriceInput,
  onMinPriceChange,
  onMaxPriceChange,
  priceError,
  rating,
  onRatingChange,
  fileType,
  onFileTypeChange,
  hasActiveFilters,
  onClearFilters,
}: ExploreFiltersProps) {
  const hasSelectedCategory =
    !category || categories.some((item) => item.slug === category);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-category`}>Category</Label>
        {categoriesLoading ? (
          <Skeleton className="h-8 w-full" />
        ) : categoriesError ? (
          <div className="flex flex-col items-start gap-2">
            <p className="text-xs text-destructive">{categoriesError}</p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={onRetryCategories}
            >
              <RefreshCw aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : categories.length === 0 && !category ? (
          <p className="text-xs text-muted-foreground">
            No categories available.
          </p>
        ) : (
          <Select
            value={category || "all"}
            onValueChange={(value) => {
              const next = typeof value === "string" ? value : "all";
              onCategoryChange(next === "all" ? "" : next);
            }}
          >
            <SelectTrigger
              id={`${idPrefix}-category`}
              className="w-full"
              aria-label="Filter by category"
            >
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {hasSelectedCategory ? null : (
                <SelectItem value={category}>
                  {category.replace(/-/g, " ")}
                </SelectItem>
              )}
              {categories.map((item) => (
                <SelectItem key={item.id} value={item.slug}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm leading-none font-medium">Price range</span>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`${idPrefix}-min-price`}
              className="text-xs font-normal text-muted-foreground"
            >
              Min ($)
            </Label>
            <Input
              id={`${idPrefix}-min-price`}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="0"
              value={minPriceInput}
              onChange={(event) => onMinPriceChange(event.target.value)}
              aria-invalid={Boolean(priceError)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={`${idPrefix}-max-price`}
              className="text-xs font-normal text-muted-foreground"
            >
              Max ($)
            </Label>
            <Input
              id={`${idPrefix}-max-price`}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="Any"
              value={maxPriceInput}
              onChange={(event) => onMaxPriceChange(event.target.value)}
              aria-invalid={Boolean(priceError)}
            />
          </div>
        </div>
        {priceError ? (
          <p className="text-xs text-destructive" role="alert">
            {priceError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-rating`}>Minimum rating</Label>
        <Select
          value={rating ? String(rating) : "any"}
          onValueChange={(value) => {
            const next = typeof value === "string" ? value : "any";
            onRatingChange(next === "any" ? undefined : Number(next));
          }}
        >
          <SelectTrigger
            id={`${idPrefix}-rating`}
            className="w-full"
            aria-label="Filter by minimum rating"
          >
            <SelectValue placeholder="Any rating" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any rating</SelectItem>
            {RATING_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-file-type`}>File type</Label>
        <Select
          value={fileType || "all"}
          onValueChange={(value) => {
            const next = typeof value === "string" ? value : "all";
            onFileTypeChange(next === "all" ? "" : next);
          }}
        >
          <SelectTrigger
            id={`${idPrefix}-file-type`}
            className="w-full"
            aria-label="Filter by file type"
          >
            <SelectValue placeholder="All file types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All file types</SelectItem>
            {FILE_TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full"
        onClick={onClearFilters}
        disabled={!hasActiveFilters}
      >
        <RotateCcw aria-hidden="true" />
        Clear filters
      </Button>
    </div>
  );
}
