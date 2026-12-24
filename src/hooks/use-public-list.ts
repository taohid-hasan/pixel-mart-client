"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api";

export interface PublicListState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function usePublicList<T>(
  loader: () => Promise<T[]>,
  fallbackError: string,
): PublicListState<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    loader()
      .then((items) => {
        if (cancelled) return;
        setData(items);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setData([]);
        setError(err instanceof ApiError ? err.message : fallbackError);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, fallbackError, loader]);

  return { data, loading, error, retry };
}
