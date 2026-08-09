import { Link } from "react-router-dom";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";

/**
 * Recipient dashboard.
 *
 * Phase 0 stub — shows empty state.
 * Phase 4 will wire to real data.
 */
export default function DashboardPage() {
  const requests: unknown[] = []; // TODO Phase 4: fetch from API

  return (
    <div className="page">
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-xl)",
        }}
      >
        <div>
          <h1>AnyPay</h1>
        </div>
        <div style={{ display: "flex", gap: "var(--space-sm)" }}>
          <Link to="/app/wallet">
            <Button variant="ghost" size="default">
              Wallet
            </Button>
          </Link>
        </div>
      </header>

      {requests.length === 0 ? (
        <EmptyState
          icon="💸"
          title="No payment requests yet"
          description="Create your first request to get paid."
          action={
            <Link to="/app/request">
              <Button variant="primary" size="lg">
                Request money
              </Button>
            </Link>
          }
        />
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "var(--space-md)",
            }}
          >
            <h2>Recent</h2>
            <Link to="/app/request">
              <Button variant="primary">Request money</Button>
            </Link>
          </div>
          {/* TODO Phase 4: render request list */}
        </div>
      )}
    </div>
  );
}
