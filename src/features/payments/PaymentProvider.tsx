import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

/**
 * Payment flow state management.
 *
 * Manages the current payment attempt lifecycle:
 * quote → review → signature → submission → status polling.
 *
 * Phase 6 will wire to Relay SDK.
 */

interface PaymentState {
  step: "idle" | "connecting" | "selecting" | "review" | "signing" | "processing" | "complete" | "failed";
  attemptId?: string;
  quote?: Record<string, unknown>;
  error?: string;
}

interface PaymentContextValue {
  state: PaymentState;
  startPayment: () => void;
  cancelPayment: () => void;
}

const PaymentContext = createContext<PaymentContextValue>({
  state: { step: "idle" },
  startPayment: () => {},
  cancelPayment: () => {},
});

export function usePayment() {
  return useContext(PaymentContext);
}

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PaymentState>({ step: "idle" });

  const startPayment = useCallback(() => {
    setState({ step: "connecting" });
  }, []);

  const cancelPayment = useCallback(() => {
    setState({ step: "idle" });
  }, []);

  return (
    <PaymentContext.Provider value={{ state, startPayment, cancelPayment }}>
      {children}
    </PaymentContext.Provider>
  );
}
