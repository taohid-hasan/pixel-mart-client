"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Package,
  Pencil,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { RatingStars } from "@/components/products/rating-stars";
import { useAuth } from "@/components/providers/auth-provider";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
  createReview,
  deleteReview,
  getMyReviews,
  getOrders,
  updateReview,
} from "@/lib/api";
import {
  collectPurchasedProducts,
  type PurchasedProduct,
} from "@/lib/buyer";
import { formatDate } from "@/lib/format";
import type { ProductReview } from "@/lib/marketplace-types";

const RATING_OPTIONS = [
  { value: 5, label: "5 - Excellent" },
  { value: 4, label: "4 - Very good" },
  { value: 3, label: "3 - Good" },
  { value: 2, label: "2 - Fair" },
  { value: 1, label: "1 - Poor" },
];

const MAX_COMMENT_LENGTH = 2000;

function parseRating(value: string) {
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < 1 || numeric > 5) return null;
  return numeric;
}

function resolveProduct(
  review: ProductReview,
  purchased: PurchasedProduct[],
) {
  const fallback = purchased.find(
    (product) => product.productId === review.productId,
  );
  const product = review.product as
    | ProductReview["product"]
    | null
    | undefined;
  return {
    name: product?.name || fallback?.name || "Product",
    thumbnail: product?.thumbnail || fallback?.thumbnail || null,
  };
}

function ReviewsSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading your reviews"
    >
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3.5 w-64" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-full" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="ml-auto h-8 w-32" />
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-5 w-8 rounded-full" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="h-full">
            <CardHeader>
              <div className="flex items-start gap-3">
                <Skeleton className="size-12 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
              <Skeleton className="h-3 w-32" />
              <div className="flex gap-2">
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-7 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ReviewsView() {
  const { user } = useAuth();
  const userId = user?.id ?? "";

  const [purchased, setPurchased] = useState<PurchasedProduct[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editTarget, setEditTarget] = useState<ProductReview | null>(null);
  const [editRating, setEditRating] = useState("");
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProductReview | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const ordersPage = await getOrders({ page: 1, limit: 100 });
      const products = collectPurchasedProducts(ordersPage.items);
      const myReviews = await getMyReviews(
        userId,
        products.map((product) => product.productId),
      );
      setPurchased(products);
      setReviews(myReviews);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load your reviews. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    void loadData().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [loadData, refreshKey]);

  const reviewedProductIds = useMemo(
    () => new Set(reviews.map((review) => review.productId)),
    [reviews],
  );
  const reviewableProducts = useMemo(
    () =>
      purchased.filter(
        (product) => !reviewedProductIds.has(product.productId),
      ),
    [purchased, reviewedProductIds],
  );

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const numericRating = parseRating(rating);
    if (!productId) {
      toast.add({
        title: "Select a product",
        description: "Choose a purchased product to review.",
        type: "error",
      });
      return;
    }
    if (numericRating === null) {
      toast.add({
        title: "Select a rating",
        description: "Choose a rating from 1 to 5 stars.",
        type: "error",
      });
      return;
    }
    const trimmedComment = comment.trim();
    if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      toast.add({
        title: "Comment too long",
        description: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await createReview({
        productId,
        rating: numericRating,
        comment: trimmedComment,
      });
      setReviews((prev) => [
        created,
        ...prev.filter((review) => review.id !== created.id),
      ]);
      setProductId("");
      setRating("");
      setComment("");
      toast.add({
        title: "Review submitted",
        description: "Thanks for sharing your feedback.",
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Could not submit review",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function openEdit(review: ProductReview) {
    setEditTarget(review);
    setEditRating(String(review.rating));
    setEditComment(review.comment ?? "");
  }

  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTarget || savingEdit) return;

    const numericRating = parseRating(editRating);
    if (numericRating === null) {
      toast.add({
        title: "Select a rating",
        description: "Choose a rating from 1 to 5 stars.",
        type: "error",
      });
      return;
    }
    const trimmedComment = editComment.trim();
    if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      toast.add({
        title: "Comment too long",
        description: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
        type: "error",
      });
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updateReview(editTarget.id, {
        rating: numericRating,
        comment: trimmedComment,
      });
      setReviews((prev) =>
        prev.map((review) =>
          review.id === updated.id ? updated : review,
        ),
      );
      setEditTarget(null);
      toast.add({
        title: "Review updated",
        description: "Your changes have been saved.",
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Could not update review",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteReview(deleteTarget.id);
      setReviews((prev) =>
        prev.filter((review) => review.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      toast.add({
        title: "Review deleted",
        description: "Your review has been removed.",
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Could not delete review",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  }

  const editProductName = editTarget
    ? resolveProduct(editTarget, purchased).name
    : "";
  const deleteProductName = deleteTarget
    ? resolveProduct(deleteTarget, purchased).name
    : "";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">My Reviews</h2>
        <p className="text-muted-foreground">
          Write reviews for products you purchased, and edit or delete the
          reviews you have shared.
        </p>
      </div>

      {loading ? (
        <ReviewsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load reviews</AlertTitle>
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
          <Card>
            <CardHeader>
              <CardTitle>
                <h3>Write a review</h3>
              </CardTitle>
              <CardDescription>
                Choose a product you purchased and share your experience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reviewableProducts.length === 0 ? (
                <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-4">
                  <p className="text-sm text-muted-foreground">
                    {purchased.length === 0
                      ? "You have not purchased any products yet. Buy a product to leave a review."
                      : "You have reviewed all of your purchased products. Delete a review to write it again."}
                  </p>
                  {purchased.length === 0 ? (
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link href="/explore" />}
                    >
                      Explore products
                    </Button>
                  ) : null}
                </div>
              ) : (
                <form
                  onSubmit={handleCreate}
                  className="flex flex-col gap-4"
                  noValidate
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="review-product">Product</Label>
                      <Select
                        value={productId || null}
                        onValueChange={(value) => {
                          setProductId(
                            typeof value === "string" ? value : "",
                          );
                        }}
                        disabled={submitting}
                      >
                        <SelectTrigger
                          id="review-product"
                          className="w-full"
                        >
                          <SelectValue placeholder="Select a purchased product" />
                        </SelectTrigger>
                        <SelectContent>
                          {reviewableProducts.map((product) => (
                            <SelectItem
                              key={product.productId}
                              value={product.productId}
                            >
                              {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label htmlFor="review-rating">Rating</Label>
                      <Select
                        value={rating || null}
                        onValueChange={(value) => {
                          setRating(
                            typeof value === "string" ? value : "",
                          );
                        }}
                        disabled={submitting}
                      >
                        <SelectTrigger
                          id="review-rating"
                          className="w-full"
                        >
                          <SelectValue placeholder="Select a rating" />
                        </SelectTrigger>
                        <SelectContent>
                          {RATING_OPTIONS.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={String(option.value)}
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="review-comment">Comment (optional)</Label>
                    <Textarea
                      id="review-comment"
                      placeholder="What did you like or dislike about this product?"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      maxLength={MAX_COMMENT_LENGTH}
                      rows={4}
                      disabled={submitting}
                    />
                    <p className="self-end text-xs text-muted-foreground">
                      {comment.length}/{MAX_COMMENT_LENGTH}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? (
                        <Spinner aria-hidden="true" />
                      ) : (
                        <Send aria-hidden="true" />
                      )}
                      {submitting ? "Submitting..." : "Submit review"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <section
            className="flex flex-col gap-4"
            aria-labelledby="my-reviews-heading"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 id="my-reviews-heading">Your reviews</h3>
              <Badge variant="secondary">{reviews.length}</Badge>
            </div>

            {reviews.length === 0 ? (
              <Empty className="border border-dashed bg-background py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MessageSquare aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No reviews yet</EmptyTitle>
                  <EmptyDescription>
                    When you review a product you purchased, it will appear
                    here so you can edit or delete it anytime.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {reviews.map((review) => {
                  const product = resolveProduct(review, purchased);
                  const trimmedComment = review.comment?.trim();
                  return (
                    <Card key={review.id} className="h-full">
                      <CardHeader>
                        <div className="flex items-start gap-3">
                          <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                            {product.thumbnail ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.thumbnail}
                                alt={product.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              <Package
                                className="size-5"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <CardTitle>
                              <Link
                                href={`/products/${review.productId}`}
                                className="line-clamp-2 hover:underline"
                              >
                                {product.name}
                              </Link>
                            </CardTitle>
                            <div className="flex flex-wrap items-center gap-2">
                              <RatingStars rating={review.rating} />
                              <span className="text-xs text-muted-foreground">
                                Rated {review.rating}/5
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col gap-4">
                        {trimmedComment ? (
                          <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                            &ldquo;{trimmedComment}&rdquo;
                          </p>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            No written comment.
                          </p>
                        )}

                        <div className="mt-auto flex flex-col gap-3">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <span>
                              Reviewed {formatDate(review.createdAt)}
                            </span>
                            {review.updatedAt &&
                            review.updatedAt !== review.createdAt ? (
                              <span>
                                · Updated {formatDate(review.updatedAt)}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEdit(review)}
                            >
                              <Pencil aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeleteTarget(review)}
                            >
                              <Trash2 aria-hidden="true" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open && !savingEdit) setEditTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit review</DialogTitle>
            <DialogDescription>
              {editProductName
                ? `Update your review for ${editProductName}.`
                : "Update your rating and comment."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleUpdate}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-review-rating">Rating</Label>
              <Select
                value={editRating || null}
                onValueChange={(value) => {
                  setEditRating(typeof value === "string" ? value : "");
                }}
                disabled={savingEdit}
              >
                <SelectTrigger
                  id="edit-review-rating"
                  className="w-full"
                >
                  <SelectValue placeholder="Select a rating" />
                </SelectTrigger>
                <SelectContent>
                  {RATING_OPTIONS.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={String(option.value)}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-review-comment">Comment (optional)</Label>
              <Textarea
                id="edit-review-comment"
                placeholder="What did you like or dislike about this product?"
                value={editComment}
                onChange={(event) => setEditComment(event.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                rows={4}
                disabled={savingEdit}
              />
              <p className="self-end text-xs text-muted-foreground">
                {editComment.length}/{MAX_COMMENT_LENGTH}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={savingEdit}
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {savingEdit ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete review?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `Your review for "${deleteProductName}" will be permanently removed.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
