import { Env } from "../index";
import { db, now } from "../db";
import { RelayStatusResult } from "./relay";

/**
 * Reconciliation service.
 *
 * Verifies that a Relay settlement matches the expected payment request
 * and updates state accordingly.
 */

export async function verifyAndSettle(
  env: Env,
  attemptId: string,
  paymentRequestId: string,
  relayStatus: RelayStatusResult
): Promise<void> {
  const mappedStatus = mapRelayStatus(relayStatus.status);

  // Update attempt status
  await db(env)
    .prepare(
      `UPDATE payment_attempts
       SET status = ?,
           destination_tx_hash = ?,
           origin_tx_hash = ?,
           updated_at = ?
       WHERE id = ?`
    )
    .bind(
      mappedStatus,
      relayStatus.destinationTxHash ?? null,
      relayStatus.originTxHash ?? null,
      now(),
      attemptId
    )
    .run();

  // If Relay reports success, independently verify and mark request PAID
  if (mappedStatus === "SUCCESS") {
    // Verify: destination is the expected settlement
    // For Phase 0, we trust Relay's success status
    // Phase 7 will add full independent verification

    await db(env)
      .prepare(
        `UPDATE payment_requests
         SET status = 'PAID', paid_attempt_id = ?, updated_at = ?
         WHERE id = ? AND status = 'PROCESSING'`
      )
      .bind(attemptId, now(), paymentRequestId)
      .run();
  }

  // Handle refunded
  if (mappedStatus === "REFUNDED") {
    await db(env)
      .prepare(
        `UPDATE payment_requests
         SET status = 'OPEN', reserved_until = NULL, updated_at = ?
         WHERE id = ?`
      )
      .bind(now(), paymentRequestId)
      .run();
  }

  // Handle failure
  if (mappedStatus === "FAILED") {
    await db(env)
      .prepare(
        `UPDATE payment_requests
         SET status = 'OPEN', reserved_until = NULL, updated_at = ?
         WHERE id = ?`
      )
      .bind(now(), paymentRequestId)
      .run();
  }
}

/**
 * Map Relay status strings to AnyPay internal statuses.
 */
function mapRelayStatus(relayStatus: string): string {
  const statusMap: Record<string, string> = {
    waiting: "CREATED",
    depositing: "SUBMITTED",
    pending: "PROCESSING",
    submitted: "PROCESSING",
    success: "SUCCESS",
    delayed: "PROCESSING",
    refunded: "REFUNDED",
    failure: "FAILED",
  };

  const lower = relayStatus.toLowerCase();
  return statusMap[lower] ?? "PROCESSING"; // Never map unknown → FAILED or SUCCESS
}
