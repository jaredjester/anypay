/**
 * User-facing error messages mapped from technical error codes.
 *
 * Never expose raw provider stack traces to users.
 */

const ERROR_MESSAGES: Record<string, string> = {
  USER_REJECTED: "Payment cancelled.",
  INSUFFICIENT_FUNDS: "Your wallet doesn't have enough funds for this payment.",
  QUOTE_EXPIRED: "The price changed. Refreshing your payment.",
  UNSUPPORTED_ROUTE: "This payment method isn't currently available.",
  PROVIDER_RATE_LIMIT: "Payments are temporarily busy. Try again in a moment.",
  PAYMENT_REFUNDED: "The payment couldn't be completed and was refunded.",
  PAYMENT_FAILED: "The payment could not be completed.",
  STATUS_UNKNOWN: "We're still checking this payment. Please don't send another payment yet.",
  PAYMENT_REQUEST_UNAVAILABLE: "This payment request is no longer available.",
  HANDLE_TAKEN: "That handle is already taken.",
  NO_PROFILE: "Create a profile first.",
  CANNOT_CANCEL: "This request cannot be cancelled.",
  UNAUTHORIZED: "Please sign in to continue.",
  NETWORK_ERROR: "Connection issue. Check your internet and try again.",
};

export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? "Something went wrong. Please try again.";
}

export function isUserFacingError(code: string): boolean {
  return code in ERROR_MESSAGES;
}
