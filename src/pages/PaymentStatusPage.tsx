import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Card from "../components/Card";
import Button from "../components/Button";
import StatusIndicator from "../components/StatusIndicator";
import type { PaymentStatusResponse } from "../types";
import { formatUsd } from "../lib/money";

/**
 * Payment processing / status page.
 *
 * Phase 6 stub — polls for status.
 */
export default function PaymentStatusPage() {
  const { slug } = useParams<{ slug: string; attemptId: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<PaymentStatusResponse | null>(null);

  // Stub status for Phase 0 demo
  useEffect(() => {
    setStatus({ status: "SUCCESS" });
  }, []);

  if (!status) {
    return (
      <div className="page page-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="page page-center">
      <div style={{ textAlign: "center", maxWidth: "360px", width: "100%" }}>
        {status.status === "SUCCESS" ? (
          <>
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                background: "var(--color-success)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2rem",
                margin: "0 auto var(--space-lg)",
              }}
            >
              ✓
            </div>
            <h1 style={{ marginBottom: "var(--space-xs)" }}>Payment complete</h1>
            <p
              style={{
                fontSize: "2rem",
                fontWeight: 700,
                marginBottom: "var(--space-md)",
              }}
            >
              {formatUsd(status.receipt?.amount ?? "0.00")}
            </p>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "var(--space-lg)" }}>
              Paid to {status.receipt?.recipient ?? "recipient"}
            </p>

            {status.receipt?.destinationTxHash && (
              <Card>
                <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
                  Transaction
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    wordBreak: "break-all",
                  }}
                >
                  {status.receipt.destinationTxHash}
                </p>
              </Card>
            )}
          </>
        ) : (
          <>
            <h1 style={{ marginBottom: "var(--space-md)" }}>Processing payment</h1>
            <StatusIndicator status={status.status} />
            <p
              style={{
                color: "var(--color-text-secondary)",
                marginTop: "var(--space-md)",
                fontSize: "0.875rem",
              }}
            >
              You can safely leave this page. The payment will continue processing.
            </p>
          </>
        )}

        <div style={{ marginTop: "var(--space-xl)" }}>
          <Button
            variant="secondary"
            full
            onClick={() => navigate(`/p/${slug}`)}
          >
            Back to request
          </Button>
        </div>
      </div>
    </div>
  );
}
