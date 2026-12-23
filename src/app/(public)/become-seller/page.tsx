"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogIn,
  RefreshCw,
  Send,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getDashboardPath, useAuth } from "@/components/providers/auth-provider";
import { api, ApiError } from "@/lib/api";

type ApplicationStatus = "pending" | "approved" | "rejected";

interface SellerApplication {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  storeDescription: string;
  contactInfo: string | Record<string, string>;
  status: ApplicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    total?: number;
    applications?: SellerApplication[];
  };
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function contactToString(contactInfo: string | Record<string, string>) {
  if (typeof contactInfo === "string") return contactInfo;
  return Object.values(contactInfo).join(" · ");
}

const statusStyles: Record<ApplicationStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  rejected:
    "border-destructive/30 bg-destructive/10 text-destructive",
};

const statusIcons: Record<ApplicationStatus, typeof Clock> = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
};

function ApplicationStatusCard({
  application,
  role,
}: {
  application: SellerApplication;
  role?: string;
}) {
  const StatusIcon = statusIcons[application.status] ?? Clock;
  const isSeller = (role ?? "").toLowerCase() === "seller";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <StatusIcon
              className={
                application.status === "approved"
                  ? "size-5 text-emerald-600 dark:text-emerald-400"
                  : application.status === "rejected"
                    ? "size-5 text-destructive"
                    : "size-5 text-amber-600 dark:text-amber-400"
              }
              aria-hidden="true"
            />
            <CardTitle>
              <h2 className="text-xl">Application status</h2>
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className={`capitalize ${statusStyles[application.status] ?? ""}`}
          >
            {application.status}
          </Badge>
        </div>
        <CardDescription>
          {application.status === "pending" &&
            "Your application is being reviewed by our team. We'll update you soon."}
          {application.status === "approved" &&
            "Congratulations! Your seller application has been approved."}
          {application.status === "rejected" &&
            "Unfortunately, your application was not approved."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid gap-4 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Store name
            </dt>
            <dd className="font-medium">{application.storeName}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Contact
            </dt>
            <dd className="break-words">{contactToString(application.contactInfo)}</dd>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Description
            </dt>
            <dd className="whitespace-pre-line text-muted-foreground">
              {application.storeDescription}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Submitted
            </dt>
            <dd>{formatDate(application.createdAt)}</dd>
          </div>
          {application.reviewedAt ? (
            <div className="flex flex-col gap-1">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Reviewed
              </dt>
              <dd>{formatDate(application.reviewedAt)}</dd>
            </div>
          ) : null}
        </dl>

        {application.reviewNote ? (
          <Alert
            variant={
              application.status === "rejected" ? "destructive" : "default"
            }
          >
            <AlertTitle>Review note</AlertTitle>
            <AlertDescription>{application.reviewNote}</AlertDescription>
          </Alert>
        ) : null}

        {application.status === "approved" ? (
          <Alert>
            <AlertTitle>Next step</AlertTitle>
            <AlertDescription>
              {isSeller
                ? "You now have seller access. Head to your seller dashboard to add products."
                : "Your account will be upgraded to a seller the next time you sign in or refresh your session."}
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
      {application.status === "approved" && isSeller ? (
        <CardFooter>
          <Button render={<Link href="/seller" />}>
            <LayoutDashboard aria-hidden="true" />
            Go to Seller Dashboard
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}

export default function BecomeSellerPage() {
  const { user, ready, refetch } = useAuth();

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const role = (user?.role ?? "").toLowerCase();
  const isAdmin = role === "admin";
  const isSeller = role === "seller";

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await api.get<ApiEnvelope<SellerApplication | null>>(
        "/seller-applications/me",
      );
      setApplication(response.data ?? null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refetch();
        return;
      }
      setLoadError(
        error instanceof ApiError
          ? error.message
          : "Could not load your seller application. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [refetch]);

  useEffect(() => {
    if (!ready || !user || isAdmin) return;
    void loadApplication();
  }, [ready, user?.id, isAdmin, loadApplication]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = storeName.trim();
    const trimmedDescription = storeDescription.trim();
    const trimmedContact = contactInfo.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      toast.add({
        title: "Invalid store name",
        description: "Store name must be between 2 and 100 characters.",
        type: "error",
      });
      return;
    }
    if (trimmedDescription.length < 3 || trimmedDescription.length > 1000) {
      toast.add({
        title: "Invalid description",
        description: "Store description must be between 3 and 1000 characters.",
        type: "error",
      });
      return;
    }
    if (trimmedContact.length < 3 || trimmedContact.length > 300) {
      toast.add({
        title: "Invalid contact info",
        description: "Contact info must be between 3 and 300 characters.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post<ApiEnvelope<SellerApplication>>(
        "/seller-applications",
        {
          storeName: trimmedName,
          storeDescription: trimmedDescription,
          contactInfo: trimmedContact,
        },
      );
      setApplication(response.data);
      setShowForm(false);
      setStoreName("");
      setStoreDescription("");
      setContactInfo("");
      toast.add({
        title: "Application submitted",
        description: "Your seller application is now pending review.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Submission failed",
        description:
          error instanceof ApiError
            ? error.message
            : "Could not submit your application. Please try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const showStatus = Boolean(application && !showForm);
  // Show form when a buyer has no application,
  // or has a rejected application and explicitly chooses to reapply.
  const formVisible =
    ready &&
    user &&
    !isAdmin &&
    !isSeller &&
    (!application ||
      (application.status === "rejected" && showForm));

  const pendingOrApproved = application &&
    (application.status === "pending" || application.status === "approved");

  const approvedByRole = isSeller && !application;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <Store className="size-5" aria-hidden="true" />
          <span className="text-sm font-medium">Sell on PixelMart</span>
        </div>
        <h1>Become a Seller</h1>
        <p className="max-w-2xl text-muted-foreground">
          Apply to open your own store on PixelMart. Once approved, you can list
          products and manage your orders from your seller dashboard.
        </p>
      </div>

      {!ready ? (
        <div className="flex flex-col gap-3 py-12 text-center">
          <Spinner className="mx-auto size-6" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Checking your account...</p>
        </div>
      ) : !user ? (
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-xl">Sign in to apply</h2>
            </CardTitle>
            <CardDescription>
              You need a PixelMart account to submit a seller application.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>
              Already have an account? Log in and continue your application.
            </p>
            <p>New to PixelMart? Create a free account in seconds.</p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2 sm:flex-row">
            <Button
              render={
                <Link href="/login?redirect=%2Fbecome-seller" />
              }
            >
              <LogIn aria-hidden="true" />
              Login to Apply
            </Button>
            <Button
              variant="outline"
              render={
                <Link href="/register?redirect=%2Fbecome-seller" />
              }
            >
              Create an Account
            </Button>
          </CardFooter>
        </Card>
      ) : isAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-xl">Admin account</h2>
            </CardTitle>
            <CardDescription>
              Admin accounts review seller applications and cannot submit one.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button render={<Link href={getDashboardPath(user)} />}>
              <LayoutDashboard aria-hidden="true" />
              Go to Admin Dashboard
            </Button>
          </CardFooter>
        </Card>
      ) : loading ? (
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load application status</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{loadError}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => void loadApplication()}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : approvedByRole ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="size-5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <CardTitle>
                <h2 className="text-xl">You&apos;re an approved seller</h2>
              </CardTitle>
            </div>
            <CardDescription>
              Your account already has seller access. Manage your store from
              the seller dashboard.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button render={<Link href="/seller" />}>
              <LayoutDashboard aria-hidden="true" />
              Go to Seller Dashboard
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {showStatus && application ? (
            <>
              <ApplicationStatusCard application={application} role={role} />
              {application.status === "rejected" && !showForm ? (
                <div>
                  <Button onClick={() => setShowForm(true)}>
                    <Send aria-hidden="true" />
                    Apply again
                  </Button>
                </div>
              ) : null}
              {pendingOrApproved ? (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <h2 className="text-lg">What happens next?</h2>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {application.status === "pending"
                      ? "Our admin team reviews applications as quickly as possible. You can return to this page anytime to check your status."
                      : "Your application has been approved and your seller tools are ready."}
                  </CardContent>
                </Card>
              ) : null}
            </>
          ) : null}

          {formVisible ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-xl">
                    {application ? "Submit a new application" : "Seller application"}
                  </h2>
                </CardTitle>
                <CardDescription>
                  Tell us about your store and how we can reach you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-5"
                  noValidate
                >
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="store-name">Store name</Label>
                    <Input
                      id="store-name"
                      type="text"
                      placeholder="e.g. Pixel Gadgets"
                      value={storeName}
                      onChange={(event) => setStoreName(event.target.value)}
                      disabled={submitting}
                      maxLength={100}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      2–100 characters.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="store-description">Store description</Label>
                    <Textarea
                      id="store-description"
                      placeholder="What will you sell? What makes your store unique?"
                      value={storeDescription}
                      onChange={(event) =>
                        setStoreDescription(event.target.value)
                      }
                      disabled={submitting}
                      maxLength={1000}
                      rows={5}
                      required
                    />
                    <p className="self-end text-xs text-muted-foreground">
                      {storeDescription.length}/1000
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contact-info">Contact information</Label>
                    <Input
                      id="contact-info"
                      type="text"
                      placeholder="Email, phone number, or business address"
                      value={contactInfo}
                      onChange={(event) => setContactInfo(event.target.value)}
                      disabled={submitting}
                      maxLength={300}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      How our team should contact you about your application.
                    </p>
                  </div>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <Spinner aria-hidden="true" />
                    ) : (
                      <Send aria-hidden="true" />
                    )}
                    {submitting ? "Submitting..." : "Submit Application"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}
