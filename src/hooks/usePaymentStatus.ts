import { useState, useEffect, useCallback, useRef } from "react";
import type { PaymentAttemptStatus } from "../types";
import { api } from "../lib/api";

/**
 * Poll payment attempt status with backoff.
 *
 * Polling schedule (per PRD §65):
 *   0-15s:  every 1s
 * 15-60s:  every 2s
 * 1-5m:   every 5s
 * 5m+:    every 10s
 *
 * Stops on terminal states: SUCCESS, REFUNDED, FAILED, CANCELLED
 */
const TERMINAL_STATES: PaymentAttemptStatus[] = [
  "SUCCESS",
  "REFUNDED",
  "FAILED",
  "CANCELLED",
  "USER_REJECTED",
  "INSUFFICIENT_FUNDS",
];

function getPollInterval(elapsedMs: number): number {
  if (elapsedMs < 15_000) return 1000;
  if (elapsedMs < 60_000) return 2000;
  if (elapsedMs < 300_000) return 5000;
  return 10_000;
}

export function usePaymentStatus(attemptId: string | null) {
  const [status, setStatus] = useState<PaymentAttemptStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const startTime = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const poll = useCallback(async () => {
    if (!attemptId) return;

    try {
      const result = await api.getAttemptStatus(attemptId);
      setStatus(result.status);

      if (TERMINAL_STATES.includes(result.status)) {
        return; // Stop polling
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to check status");
      return; // Stop on error
    }

    // Schedule next poll
    const elapsed = Date.now() - startTime.current;
    const interval = getPollInterval(elapsed);
    timerRef.current = setTimeout(poll, interval);
  }, [attemptId]);

  useEffect(() => {
    if (!attemptId) return;
    startTime.current = Date.now();
    poll();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [attemptId, poll]);

  const isTerminal = status ? TERMINAL_STATES.includes(status) : false;

  return { status, error, isTerminal };
}
