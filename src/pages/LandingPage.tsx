import { Link } from "react-router-dom";
import Button from "../components/Button";

export default function LandingPage() {
  return (
    <div className="page page-center">
      <div style={{ textAlign: "center", maxWidth: "360px" }}>
        <h1 style={{ marginBottom: "var(--space-sm)" }}>AnyPay</h1>
        <p
          style={{
            color: "var(--color-text-secondary)",
            marginBottom: "var(--space-xl)",
            fontSize: "1.125rem",
          }}
        >
          Request money. Get paid. No blockchain required.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
          <Link to="/app">
            <Button variant="primary" size="lg" full>
              Create a payment request
            </Button>
          </Link>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
            }}
          >
            Powered by USDC on Base
          </p>
        </div>
      </div>
    </div>
  );
}
