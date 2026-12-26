"use client";

import { useEffect } from "react";
import {
  ErrorState,
  getErrorDigest,
} from "@/components/system/error-state";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Root route error:", error);
  }, [error]);

  return (
    <ErrorState
      digest={getErrorDigest(error)}
      onRetry={retry}
      fullScreen
    />
  );
}
