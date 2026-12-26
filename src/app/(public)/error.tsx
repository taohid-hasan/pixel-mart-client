"use client";

import { useEffect } from "react";
import {
  ErrorState,
  getErrorDigest,
} from "@/components/system/error-state";

export default function PublicError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Public page error:", error);
  }, [error]);

  return (
    <ErrorState
      title="This page could not be loaded"
      description="Something went wrong while loading this page. Try again, and if the problem continues, head back home or contact support."
      digest={getErrorDigest(error)}
      onRetry={retry}
    />
  );
}
