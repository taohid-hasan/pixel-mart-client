"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { PackageSearch, RefreshCw, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  ApiError,
  getRecommendations,
  type RecommendationMeta,
  type RecommendationProduct,
} from "@/lib/api";

const MAX_QUERY_LENGTH = 500;
const MIN_QUERY_LENGTH = 2;
const RESULT_GRID_CLASS = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4";

const EXAMPLE_QUERIES = [
  "I need a clean UI kit for a SaaS dashboard",
  "Find icon packs for a mobile app",
  "Looking for presentation templates for a pitch deck",
  "Recommend code snippets and plugins for developers",
];

function RecommendationsSkeleton() {
  return (
    <div
      className={RESULT_GRID_CLASS}
      aria-busy="true"
      aria-label="Generating recommendations"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <ProductCardSkeleton key={index} showReason />
      ))}
    </div>
  );
}

export function RecommendationsView() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const requestIdRef = useRef(0);

  const [query, setQuery] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [items, setItems] = useState<RecommendationProduct[]>([]);
  const [meta, setMeta] = useState<RecommendationMeta | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitQuery(rawQuery: string) {
    const trimmed = rawQuery.trim();

    if (trimmed.length < MIN_QUERY_LENGTH) {
      setValidationError(
        "Describe what you are looking for using at least 2 characters.",
      );
      return;
    }
    if (trimmed.length > MAX_QUERY_LENGTH) {
      setValidationError(
        `Keep your request to ${MAX_QUERY_LENGTH} characters or fewer.`,
      );
      return;
    }

    const requestId = ++requestIdRef.current;
    setValidationError(null);
    setSubmittedQuery(trimmed);
    setHasSearched(true);
    setLoading(true);
    setError(null);
    setItems([]);
    setMeta(null);

    try {
      const result = await getRecommendations(trimmed);
      if (requestId !== requestIdRef.current) return;
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not generate recommendations. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }

  function applyExample(example: string) {
    setQuery(example);
    setValidationError(null);
    textareaRef.current?.focus();
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit gap-1.5">
          <Sparkles
            className="size-3.5 text-primary"
            aria-hidden="true"
          />
          AI Recommendations
        </Badge>
        <h1 className="text-2xl leading-tight sm:text-3xl">
          Find the right asset, faster
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Describe what you need in your own words. PixelMart AI reviews
          approved products and explains why each match fits your project.
        </p>
      </div>

      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitQuery(query);
          }}
          className="flex flex-col gap-4"
          noValidate
        >
          <CardHeader>
            <Label htmlFor="recommendation-query" className="text-base">
              What are you looking for?
            </Label>
            <CardDescription>
              Include the product type, style, or use case to get more relevant
              matches.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Textarea
                ref={textareaRef}
                id="recommendation-query"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. I need a dark-mode admin dashboard UI kit with charts and reusable components..."
                rows={3}
                maxLength={MAX_QUERY_LENGTH}
                disabled={loading}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError
                    ? "recommendation-query-help recommendation-query-error"
                    : "recommendation-query-help"
                }
                className="min-h-24 resize-y"
              />
              <div
                id="recommendation-query-help"
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span>
                  Required · {MIN_QUERY_LENGTH}–{MAX_QUERY_LENGTH} characters
                </span>
                <span>
                  {query.length}/{MAX_QUERY_LENGTH}
                </span>
              </div>
              {validationError ? (
                <p
                  id="recommendation-query-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {validationError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Need inspiration? Try one of these:
              </span>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((example) => (
                  <Button
                    key={example}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={loading}
                    onClick={() => applyExample(example)}
                    className="h-auto max-w-full justify-start py-1.5 text-left whitespace-normal"
                  >
                    {example}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Recommendations use approved PixelMart products only.
              </p>
              <Button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto"
              >
                {loading ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <Sparkles aria-hidden="true" />
                )}
                {loading ? "Finding matches..." : "Get recommendations"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>

      {loading ? (
        <RecommendationsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not get recommendations</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => void submitQuery(submittedQuery)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : items.length > 0 ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2>Recommended for you</h2>
              <Badge variant="secondary">{items.length}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Matches for &ldquo;{meta?.query || submittedQuery}&rdquo;
              {meta && meta.candidateCount > 0
                ? ` · AI selected from ${meta.candidateCount} candidate ${
                    meta.candidateCount === 1 ? "product" : "products"
                  }`
                : ""}
            </p>
          </div>

          <div className={RESULT_GRID_CLASS}>
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                reason={product.reason}
              />
            ))}
          </div>
        </div>
      ) : hasSearched ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageSearch aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No matching products found</EmptyTitle>
            <EmptyDescription>
              We could not find approved products for &ldquo;{submittedQuery}
              &rdquo;. Try describing your need differently or browse the full
              catalog.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/explore" />}
            >
              Explore products
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}
    </section>
  );
}
