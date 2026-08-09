import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import CopyButton from "../components/CopyButton";
import { formatAtomicUsd } from "../lib/money";
import { shortenAddress } from "../lib/addresses";

/**
 * Recipient wallet view.
 *
 * Phase 8 stub — shows embedded wallet info.
 */
export default function WalletPage() {
  const navigate = useNavigate();

  // TODO Phase 8: fetch real balance from chain
  const balance = 0;
  const address = "0x0000000000000000000000000000000000000000";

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

      <h1 style={{ marginBottom: "var(--space-xl)" }}>Your wallet</h1>

      <Card>
        <div style={{ textAlign: "center", marginBottom: "var(--space-lg)" }}>
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              marginBottom: "var(--space-xs)",
            }}
          >
            Your balance
          </p>
          <p style={{ fontSize: "2.5rem", fontWeight: 700 }}>
            {formatAtomicUsd(balance)}
          </p>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            USDC on Base
          </p>
        </div>

        <div style={{ marginBottom: "var(--space-md)" }}>
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-xs)",
            }}
          >
            Wallet address
          </p>
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.875rem",
              wordBreak: "break-all",
              padding: "var(--space-sm)",
              background: "#f5f5f5",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {shortenAddress(address)}
          </p>
          <div style={{ marginTop: "var(--space-sm)" }}>
            <CopyButton text={address} label="Copy address" full />
          </div>
        </div>

        <Button
          variant="primary"
          full
          onClick={() => navigate("/app/wallet/send")}
        >
          Send USDC
        </Button>
      </Card>
    </div>
  );
}
