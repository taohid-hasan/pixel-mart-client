"use client";

import { useEffect } from "react";
import {
  ErrorState,
  getErrorDigest,
} from "@/components/system/error-state";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard page error:", error);
  }, [error]);

  return (
    <ErrorState
      title="Could not load this dashboard page"
      description="Something went wrong while loading this section. Try again, or use the navigation to open another page."
      digest={getErrorDigest(error)}
      onRetry={retry}
    />
  );
}
