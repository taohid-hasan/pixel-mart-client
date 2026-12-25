"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  SearchX,
  Store,
  XCircle,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  getAdminApplications,
  reviewAdminApplication,
  type AdminApplicationListMeta,
  type AdminSellerApplication,
  type AdminSellerApplicationStatus,
} from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_STYLES: Record<AdminSellerApplicationStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

const STATUS_ICONS: Record<
  AdminSellerApplicationStatus,
  typeof Clock
> = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
};

type ReviewAction = Exclude<AdminSellerApplicationStatus, "pending">;

interface ReviewTarget {
  application: AdminSellerApplication;
  action: ReviewAction;
}

function normalizeStatus(status: string): AdminSellerApplicationStatus {
  return status === "approved" || status === "rejected" ? status : "pending";
}

function getStoreName(application: AdminSellerApplication) {
  return application.storeName?.trim() || "Untitled store";
}

function getApplicantName(application: AdminSellerApplication) {
  return application.applicantName?.trim() || "Applicant";
}

function formatContactInfo(
  contactInfo: AdminSellerApplication["contactInfo"],
) {
  if (typeof contactInfo === "string") {
    return contactInfo.trim() || "—";
  }
  if (contactInfo && typeof contactInfo === "object") {
    const values = Object.values(contactInfo)
      .filter(
        (value): value is string =>
          typeof value === "string" && value.trim() !== "",
      )
      .map((value) => value.trim());
    return values.length > 0 ? values.join(" · ") : "—";
  }
  return "—";
}

function ApplicationsSkeleton() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2"
      aria-busy="true"
      aria-label="Loading seller applications"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-full">
          <CardHeader>
            <div className="flex items-start gap-3">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-52 max-w-full" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-7 w-36 rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AdminApplicationsView() {
  const [applications, setApplications] = useState<AdminSellerApplication[]>(
    [],
  );
  const [meta, setMeta] = useState<AdminApplicationListMeta>({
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

  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadApplications = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminApplications({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as AdminSellerApplicationStatus),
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

      setApplications(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load seller applications. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications, refreshKey]);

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

  function applyApplicationUpdate(updated: AdminSellerApplication) {
    const matchesStatus =
      statusFilter === "all" || statusFilter === updated.status;
    if (matchesStatus) {
      setApplications((previous) =>
        previous.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
    } else {
      setRefreshKey((value) => value + 1);
    }
  }

  function openReview(
    application: AdminSellerApplication,
    action: ReviewAction,
  ) {
    setReviewTarget({ application, action });
    setReviewNote("");
    setReviewError(null);
  }

  function closeReview() {
    if (reviewSaving) return;
    setReviewTarget(null);
    setReviewNote("");
    setReviewError(null);
  }

  async function handleReviewSubmit() {
    const target = reviewTarget;
    if (!target || reviewSaving) return;
    const trimmedNote = reviewNote.trim();
    if (trimmedNote.length > 500) {
      setReviewError("Review note must not exceed 500 characters.");
      return;
    }

    setReviewSaving(true);
    setReviewError(null);
    try {
      const updated = await reviewAdminApplication(
        target.application.id,
        target.action,
        trimmedNote || undefined,
      );
      setReviewTarget(null);
      setReviewNote("");
      applyApplicationUpdate(updated);
      toast.add({
        title:
          target.action === "approved"
            ? "Application approved"
            : "Application rejected",
        description:
          target.action === "approved"
            ? `${getStoreName(updated)} was approved and ${getApplicantName(updated)} is now a seller.`
            : `${getStoreName(updated)}'s application was rejected.`,
        type: "success",
      });
    } catch (err) {
      setReviewError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setReviewSaving(false);
    }
  }

  const activeAction = reviewTarget?.action ?? "approved";
  const activeApplication = reviewTarget?.application ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Seller Applications</h2>
        <p className="text-muted-foreground">
          Review requests from buyers who want to open a store. Approving an
          application promotes the applicant to a seller.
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
            placeholder="Search by store, applicant, or email"
            aria-label="Search seller applications by store, applicant, or email"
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
            className="w-full sm:w-40"
            aria-label="Filter applications by status"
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
        <ApplicationsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load applications</AlertTitle>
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
      ) : applications.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <Store aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters
                ? "No matching applications"
                : "No seller applications yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No applications match your search and status filter. Try changing or clearing them."
                : "When buyers apply to become sellers, their requests will appear here for review."}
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
            <h3>Applications</h3>
            <Badge variant="secondary">{meta.total.toLocaleString()}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {applications.map((application) => {
              const status = normalizeStatus(application.status);
              const StatusIcon = STATUS_ICONS[status];
              const storeName = getStoreName(application);
              const applicantName = getApplicantName(application);
              const isPending = status === "pending";
              return (
                <Card key={application.id} className="h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Store className="size-5" aria-hidden="true" />
                        </span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <CardTitle>
                            <h3 className="break-words">{storeName}</h3>
                          </CardTitle>
                          <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-medium text-foreground">
                              {applicantName}
                            </span>
                            <span className="break-all">
                              {application.applicantEmail || "No email"}
                            </span>
                          </CardDescription>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "shrink-0 capitalize",
                          STATUS_STYLES[status],
                        )}
                      >
                        <StatusIcon aria-hidden="true" />
                        {status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Store description
                      </h4>
                      <p className="text-sm leading-6 break-words whitespace-pre-line text-muted-foreground">
                        {application.storeDescription?.trim() ||
                          "No description provided."}
                      </p>
                    </div>

                    <dl className="grid gap-3 rounded-lg border bg-muted/20 p-3 text-sm sm:grid-cols-2">
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">
                          Contact info
                        </dt>
                        <dd className="break-words">
                          {formatContactInfo(application.contactInfo)}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Submitted
                        </dt>
                        <dd>{formatDate(application.createdAt)}</dd>
                      </div>
                      <div className="flex flex-col gap-1">
                        <dt className="text-xs text-muted-foreground">
                          Reviewed
                        </dt>
                        <dd>
                          {application.reviewedAt
                            ? formatDate(application.reviewedAt)
                            : "Not yet"}
                        </dd>
                      </div>
                    </dl>

                    {application.reviewNote ? (
                      <Alert
                        variant={
                          status === "rejected" ? "destructive" : "default"
                        }
                      >
                        <AlertTitle>Review note</AlertTitle>
                        <AlertDescription className="break-words whitespace-pre-line">
                          {application.reviewNote}
                        </AlertDescription>
                      </Alert>
                    ) : null}

                    {isPending ? (
                      <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => openReview(application, "approved")}
                        >
                          <CheckCircle2 aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openReview(application, "rejected")}
                        >
                          <XCircle aria-hidden="true" />
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {applications.length} of {meta.total.toLocaleString()}{" "}
              application{meta.total === 1 ? "" : "s"}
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

      <Dialog
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => {
          if (!open) closeReview();
        }}
      >
        <DialogContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleReviewSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>
                {activeAction === "approved"
                  ? "Approve seller application?"
                  : "Reject seller application?"}
              </DialogTitle>
              <DialogDescription>
                {activeApplication
                  ? activeAction === "approved"
                    ? `Approve ${getStoreName(activeApplication)}? ${getApplicantName(activeApplication)} will be promoted to a seller account and can start listing products.`
                    : `Reject ${getStoreName(activeApplication)}? ${getApplicantName(activeApplication)} will remain a buyer and can submit a new application later.`
                  : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-2">
              <Label htmlFor="application-review-note">
                Review note (optional)
              </Label>
              <Textarea
                id="application-review-note"
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                maxLength={500}
                rows={4}
                placeholder={
                  activeAction === "approved"
                    ? "Add an optional note for the applicant..."
                    : "Add an optional reason for rejecting this application..."
                }
                disabled={reviewSaving}
              />
              <p className="text-xs text-muted-foreground">
                {reviewNote.trim().length}/500 characters
              </p>
            </div>

            {reviewError ? (
              <Alert variant="destructive">
                <AlertDescription>{reviewError}</AlertDescription>
              </Alert>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={reviewSaving}
                onClick={closeReview}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={
                  activeAction === "rejected" ? "destructive" : "default"
                }
                disabled={reviewSaving}
              >
                {reviewSaving ? (
                  <Spinner aria-hidden="true" />
                ) : activeAction === "approved" ? (
                  <CheckCircle2 aria-hidden="true" />
                ) : (
                  <XCircle aria-hidden="true" />
                )}
                {reviewSaving
                  ? activeAction === "approved"
                    ? "Approving..."
                    : "Rejecting..."
                  : activeAction === "approved"
                    ? "Approve application"
                    : "Reject application"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
