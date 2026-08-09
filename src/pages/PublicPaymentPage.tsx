import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import Button from "../components/Button";
import StatusIndicator from "../components/StatusIndicator";
import Avatar from "../components/Avatar";
import Skeleton from "../components/Skeleton";
import { api } from "../lib/api";
import { formatUsd } from "../lib/money";
import type { PublicPaymentRequest } from "../types";

/**
 * Public payment page — what the payer sees when opening a payment link.
 *
 * Phase 4 stub — shows the request.
 * Phase 6 will add wallet connection and Relay integration.
 */
export default function PublicPaymentPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [request, setRequest] = useState<PublicPaymentRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .getPublicRequest(slug)
      .then(setRequest)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, [slug]);

  const handlePay = useCallback(() => {
    // TODO Phase 6: integrate wallet connection + Relay
    navigate(`/p/${slug}/status/demo`);
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="page page-center">
        <Skeleton width="120px" height="24px" />
        <Skeleton width="200px" height="48px" />
        <Skeleton width="280px" height="56px" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="page page-center">
        <h2>Payment request not found</h2>
        <p style={{ color: "var(--color-text-secondary)", marginTop: "var(--space-sm)" }}>
          This link may have expired or been cancelled.
        </p>
      </div>
    );
  }

  const isPayable = request.status === "OPEN";

  return (
    <div className="page page-center">
      <div style={{ textAlign: "center", maxWidth: "360px", width: "100%" }}>
        <div style={{ marginBottom: "var(--space-lg)" }}>
          <Avatar name={request.recipient.displayName} size={56} />
        </div>

        <p
          style={{
            fontSize: "1.125rem",
            color: "var(--color-text-secondary)",
            marginBottom: "var(--space-xs)",
          }}
        >
          {request.recipient.displayName} requested
        </p>

        <p className="amount-large" style={{ marginBottom: "var(--space-sm)" }}>
          {formatUsd(request.amount)}
        </p>

        {request.note && (
          <p
            style={{
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-md)",
              fontStyle: "italic",
            }}
          >
            "{request.note}"
          </p>
        )}

        <div style={{ marginBottom: "var(--space-lg)" }}>
          <StatusIndicator status={request.status} />
        </div>

        {isPayable ? (
          <Button variant="primary" size="lg" full onClick={handlePay}>
            Pay {formatUsd(request.amount)}
          </Button>
        ) : (
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
            This request is no longer accepting payments.
          </p>
        )}

        <p
          style={{
            fontSize: "0.75rem",
            color: "var(--color-text-secondary)",
            marginTop: "var(--space-lg)",
          }}
        >
          Payment settles digitally via USDC
        </p>
      </div>
    </div>
  );
}
