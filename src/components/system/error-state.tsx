"use client";

import Link from "next/link";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function getErrorDigest(error: unknown) {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" && digest ? digest : null;
  }
  return null;
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  digest?: string | null;
  onRetry: () => void;
  fullScreen?: boolean;
}

export function ErrorState({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this page. Try again, and if the problem continues, head back home.",
  digest,
  onRetry,
  fullScreen = false,
}: ErrorStateProps) {
  const content = (
    <Card className="w-full max-w-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" aria-hidden="true" />
        </div>
        <CardTitle>
          <h1 className="text-2xl">{title}</h1>
        </CardTitle>
        <CardDescription className="leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {digest ? (
          <p className="rounded-lg border bg-muted/40 px-3 py-2 text-center font-mono text-xs break-all text-muted-foreground">
            Error reference: {digest}
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button type="button" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
          <Button type="button" variant="outline" render={<Link href="/" />}>
            <Home aria-hidden="true" />
            Back to home
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/20 px-4 py-12 sm:px-6">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center px-4 py-12">
      {content}
    </div>
  );
}
