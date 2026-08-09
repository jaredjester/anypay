import { useState, useCallback } from "react";
import { ApiRequestError } from "../lib/api";

/**
 * Generic API mutation hook with loading/error state.
 */
export function useMutation<T, Args extends unknown[]>(
  fn: (...args: Args) => Promise<T>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (...args: Args): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        return result;
      } catch (err) {
        const message =
          err instanceof ApiRequestError
            ? err.message
            : err instanceof Error
            ? err.message
            : "An unexpected error occurred.";
        setError(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [fn]
  );

  return { mutate, loading, error, reset: () => setError(null) };
}
