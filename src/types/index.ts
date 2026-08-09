/** Application-level types */

export type PaymentRequestStatus =
  | "OPEN"
  | "RESERVED"
  | "PROCESSING"
  | "PAID"
  | "CANCELLED"
  | "EXPIRED"
  | "FAILED";

export type PaymentAttemptStatus =
  | "CREATED"
  | "QUOTED"
  | "AWAITING_SIGNATURE"
  | "SUBMITTED"
  | "DEPOSITING"
  | "PENDING"
  | "SUCCESS"
  | "USER_REJECTED"
  | "QUOTE_EXPIRED"
  | "INSUFFICIENT_FUNDS"
  | "REFUNDED"
  | "FAILED"
  | "CANCELLED"
  | "STATUS_UNKNOWN";

export interface UserProfile {
  id: string;
  handle: string;
  displayName: string;
  walletAddress: string;
  createdAt: string;
}

export interface PaymentRequest {
  id: string;
  slug: string;
  amount: string;
  note: string | null;
  status: PaymentRequestStatus;
  createdAt: string;
}

export interface PublicPaymentRequest {
  slug: string;
  recipient: {
    displayName: string;
    handle: string;
  };
  amount: string;
  note: string | null;
  status: PaymentRequestStatus;
  expiresAt: string | null;
}

export interface ReservationResult {
  attemptId: string;
  reservationExpiresAt: string;
  paymentConstraints: {
    destinationChainId: number;
    destinationCurrency: string;
    amountAtomic: string;
    recipient: string;
  };
}

export interface PaymentStatusResponse {
  status: PaymentAttemptStatus;
  receipt?: {
    amount: string;
    recipient: string;
    destinationTxHash: string;
  };
  stage?: string;
}
