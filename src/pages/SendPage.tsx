import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { isValidEvmAddress } from "../lib/addresses";
import { useToast } from "../components/Toast";

/**
 * Send USDC from embedded wallet.
 *
 * Phase 8 stub.
 */
export default function SendPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const isValid = isValidEvmAddress(address) && parseFloat(amount) > 0;

  const handleSend = useCallback(async () => {
    if (!isValid) return;
    setLoading(true);

    // TODO Phase 8: sign and send via Privy wallet
    addToast("info", "Send functionality coming in a future update.");
    setLoading(false);
  }, [isValid, addToast]);

  return (
    <div className="page">
      <div style={{ marginBottom: "var(--space-lg)" }}>
        <button
          className="btn btn-ghost"
          onClick={() => navigate("/app/wallet")}
          style={{ padding: "4px 8px" }}
        >
          ← Wallet
        </button>
      </div>

      <h1 style={{ marginBottom: "var(--space-xl)" }}>Send USDC</h1>

      <div style={{ marginBottom: "var(--space-lg)" }}>
        <label className="input-label" htmlFor="address">
          Recipient address
        </label>
        <input
          id="address"
          type="text"
          className={`input ${address && !isValidEvmAddress(address) ? "input-error" : ""}`}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="0x..."
          spellCheck={false}
        />
        {address && !isValidEvmAddress(address) && (
          <p className="input-error-text">Invalid wallet address</p>
        )}
      </div>

      <div style={{ marginBottom: "var(--space-lg)" }}>
        <label className="input-label" htmlFor="sendAmount">
          Amount (USDC)
        </label>
        <input
          id="sendAmount"
          type="number"
          className="input"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          min="0"
          step="0.01"
        />
      </div>

      <div
        style={{
          background: "#f5f5f5",
          padding: "var(--space-md)",
          borderRadius: "var(--radius-md)",
          marginBottom: "var(--space-lg)",
        }}
      >
        <div className="fee-row">
          <span className="fee-label">Network</span>
          <span className="fee-value">Base</span>
        </div>
        <div className="fee-row">
          <span className="fee-label">Asset</span>
          <span className="fee-value">USDC</span>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        full
        disabled={!isValid}
        loading={loading}
        onClick={handleSend}
      >
        {isValid && amount ? `Send ${amount} USDC` : "Enter amount and address"}
      </Button>
    </div>
  );
}
