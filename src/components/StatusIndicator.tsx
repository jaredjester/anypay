import type { PaymentRequestStatus, PaymentAttemptStatus } from "../types";

interface Props {
  status: PaymentRequestStatus | PaymentAttemptStatus;
  label?: string;
}

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Waiting",
  RESERVED: "Reserved",
  PROCESSING: "Processing",
  PAID: "Paid",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  FAILED: "Failed",
  CREATED: "Created",
  QUOTED: "Quoted",
  AWAITING_SIGNATURE: "Awaiting signature",
  SUBMITTED: "Submitted",
  DEPOSITING: "Depositing",
  PENDING: "Pending",
  SUCCESS: "Complete",
  USER_REJECTED: "Cancelled",
  QUOTE_EXPIRED: "Expired",
  INSUFFICIENT_FUNDS: "Failed",
  REFUNDED: "Refunded",
  STATUS_UNKNOWN: "Checking...",
};

const STATUS_CLASSES: Record<string, string> = {
  OPEN: "status-open",
  RESERVED: "status-processing",
  PROCESSING: "status-processing",
  PAID: "status-paid",
  CANCELLED: "status-cancelled",
  EXPIRED: "status-expired",
  FAILED: "status-failed",
  SUCCESS: "status-paid",
  REFUNDED: "status-failed",
};

export default function StatusIndicator({ status, label }: Props) {
  const displayLabel = label ?? STATUS_LABELS[status] ?? status;
  const className = STATUS_CLASSES[status] ?? "status-open";

  return (
    <span className={`status-badge ${className}`} role="status">
      {displayLabel}
    </span>
  );
}
