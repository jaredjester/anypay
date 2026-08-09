import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import MoneyInput from "../components/MoneyInput";
import { isValidUsdAmount, formatUsd } from "../lib/money";
import { api } from "../lib/api";
import { useToast } from "../components/Toast";

export default function CreateRequestPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = isValidUsdAmount(amount, 1, 1000);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);

    try {
      const result = await api.createPaymentRequest({
        amount,
        note: note.trim() || undefined,
      });
      navigate(`/app/request/${result.id}`, { state: result });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create request.";
      setError(message);
      addToast("error", message);
    } finally {
      setLoading(false);
    }
  }, [amount, note, canSubmit, navigate, addToast]);

  return (
    <div className="page">
      <div style={{ marginBottom: "var(--space-lg)" }}>
        <button
          className="btn btn-ghost"
          onClick={() => navigate(-1)}
          style={{ padding: "4px 8px" }}
        >
          ← Back
        </button>
      </div>

      <h1 style={{ marginBottom: "var(--space-xl)", textAlign: "center" }}>
        Request money
      </h1>

      <MoneyInput value={amount} onChange={setAmount} />

      {amount && isValidUsdAmount(amount) && (
        <p
          style={{
            textAlign: "center",
            color: "var(--color-text-secondary)",
            marginTop: "var(--space-sm)",
            fontSize: "0.875rem",
          }}
        >
          = {formatUsd(amount)} USDC on Base
        </p>
      )}

      <div style={{ marginTop: "var(--space-lg)" }}>
        <label className="input-label" htmlFor="note">
          What's this for? (optional)
        </label>
        <input
          id="note"
          type="text"
          className="input"
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 120))}
          placeholder="Dinner, tickets, rent..."
          maxLength={120}
        />
        <span className="input-hint">{note.length}/120</span>
      </div>

      {error && (
        <p
          className="input-error-text"
          style={{ textAlign: "center", marginTop: "var(--space-md)" }}
          role="alert"
        >
          {error}
        </p>
      )}

      <div style={{ marginTop: "var(--space-xl)" }}>
        <Button
          variant="primary"
          size="lg"
          full
          disabled={!canSubmit}
          loading={loading}
          onClick={handleSubmit}
        >
          {canSubmit ? `Request ${formatUsd(amount)}` : "Enter an amount"}
        </Button>
      </div>
    </div>
  );
}
