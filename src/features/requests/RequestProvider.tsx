import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { PaymentRequest } from "../../types";
import { api } from "../../lib/api";

/**
 * Payment request list management.
 *
 * Phase 4 will wire to real API data.
 */

interface RequestContextValue {
  requests: PaymentRequest[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const RequestContext = createContext<RequestContextValue>({
  requests: [],
  loading: false,
  refresh: async () => {},
});

export function useRequests() {
  return useContext(RequestContext);
}

export function RequestProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listPaymentRequests();
      setRequests(data.requests);
    } catch {
      // Silently fail — user may not be authenticated yet
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <RequestContext.Provider value={{ requests, loading, refresh }}>
      {children}
    </RequestContext.Provider>
  );
}
