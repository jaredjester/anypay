/**
 * API client.
 *
 * Uses native fetch. All requests go through the Cloudflare Worker.
 */

const API_BASE = "/api";

interface ApiError {
  error: string;
  message: string;
}

export class ApiRequestError extends Error {
  error: string;
  status: number;

  constructor(error: string, message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.error = error;
    this.status = status;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options?: { idempotencyKey?: string }
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options?.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  const token = localStorage.getItem("anypay_token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => ({
      error: "UNKNOWN",
      message: "An unexpected error occurred.",
    }))) as ApiError;

    throw new ApiRequestError(
      errorBody.error || "UNKNOWN",
      errorBody.message || "An unexpected error occurred.",
      response.status
    );
  }

  return response.json() as Promise<T>;
}

// Convenience methods
export const api = {
  get: <T>(path: string) => request<T>("GET", path),

  post: <T>(path: string, body?: unknown, opts?: { idempotencyKey?: string }) =>
    request<T>("POST", path, body, opts),

  // Auth
  getMe: () => api.get<{ profile: import("../types").UserProfile | null }>("/me"),

  createProfile: (data: { handle: string; displayName: string }) =>
    api.post<{ profile: import("../types").UserProfile }>("/me", data),

  // Payment Requests
  createPaymentRequest: (data: { amount: string; note?: string }) =>
    api.post<{
      id: string;
      slug: string;
      amount: string;
      status: string;
      url: string;
    }>("/payment-requests", data, { idempotencyKey: crypto.randomUUID() }),

  listPaymentRequests: () =>
    api.get<{ requests: import("../types").PaymentRequest[] }>("/payment-requests"),

  cancelPaymentRequest: (id: string) =>
    api.post<{ status: string }>(`/payment-requests/${id}/cancel`),

  // Public
  getPublicRequest: (slug: string) =>
    api.get<import("../types").PublicPaymentRequest>(`/public/payment-requests/${slug}`),

  reserveRequest: (slug: string, payerWallet: string) =>
    api.post<import("../types").ReservationResult>(
      `/public/payment-requests/${slug}/reserve`,
      { payerWallet }
    ),

  // Payment Attempts
  submitAttempt: (
    attemptId: string,
    data: {
      relayRequestId: string;
      originChainId: number;
      originCurrency: string;
      payerWallet: string;
    }
  ) => api.post<{ status: string }>(`/payment-attempts/${attemptId}/submitted`, data),

  getAttemptStatus: (attemptId: string) =>
    api.get<import("../types").PaymentStatusResponse>(
      `/payment-attempts/${attemptId}/status`
    ),
};

/**
 * Store the Privy access token for authenticated requests.
 */
export function setAuthToken(token: string): void {
  localStorage.setItem("anypay_token", token);
}

export function clearAuthToken(): void {
  localStorage.removeItem("anypay_token");
}
