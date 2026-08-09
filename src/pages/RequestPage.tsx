import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useState, useCallback } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import CopyButton from "../components/CopyButton";
import QRCode from "../components/QRCode";
import StatusIndicator from "../components/StatusIndicator";
import { formatUsd } from "../lib/money";
import { api } from "../lib/api";
import { useToast } from "../components/Toast";

/**
 * Share screen after creating a request.
 * Shows the link, QR code, and status.
 */
export default function RequestPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [showQr, setShowQr] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const state = location.state as {
    slug?: string;
    amount?: string;
    status?: string;
  } | null;

  const slug = state?.slug ?? "";
  const amount = state?.amount ?? "0.00";
  const paymentUrl = `${window.location.origin}/p/${slug}`;

  const handleCancel = useCallback(async () => {
    if (!id) return;
    setCancelling(true);
    try {
      await api.cancelPaymentRequest(id);
      addToast("info", "Request cancelled.");
      navigate("/app");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to cancel.";
      addToast("error", message);
    } finally {
      setCancelling(false);
    }
  }, [id, navigate, addToast]);

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Payment request",
          text: `Payment request for ${formatUsd(amount)}`,
          url: paymentUrl,
        });
      } catch {
        // User cancelled share
      }
    }
  }, [amount, paymentUrl]);

  return (
    <div className="page">
      <div style={{ marginBottom: "var(--space-lg)" }}>
        <button
          className="btn btn-ghost"
          onClick={() => navigate("/app")}
          style={{ padding: "4px 8px" }}
        >
          ← Dashboard
        </button>
      </div>

      <div style={{ textAlign: "center", marginBottom: "var(--space-xl)" }}>
        <p
          style={{
            fontSize: "2rem",
            fontWeight: 700,
            marginBottom: "var(--space-xs)",
          }}
        >
          {formatUsd(amount)}
        </p>
        <p style={{ color: "var(--color-text-secondary)", marginBottom: "var(--space-md)" }}>
          Waiting for payment
        </p>
        <StatusIndicator status="OPEN" />
      </div>

      <Card>
        <div style={{ textAlign: "center" }}>
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-sm)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Payment link
          </p>
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.875rem",
              wordBreak: "break-all",
              marginBottom: "var(--space-md)",
              padding: "var(--space-sm)",
              background: "#f5f5f5",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {paymentUrl}
          </p>
          <div
            style={{
              display: "flex",
              gap: "var(--space-sm)",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <CopyButton text={paymentUrl} />
            {typeof navigator.share === "function" && (
              <Button variant="secondary" onClick={handleShare}>
                Share
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setShowQr(!showQr)}
            >
              {showQr ? "Hide QR" : "Show QR"}
            </Button>
          </div>
        </div>
      </Card>

      {showQr && <QRCode value={paymentUrl} />}

      <div style={{ marginTop: "var(--space-xl)", textAlign: "center" }}>
        <Button
          variant="danger"
          onClick={handleCancel}
          loading={cancelling}
        >
          Cancel request
        </Button>
      </div>
    </div>
  );
}
