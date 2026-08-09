import { Env } from "../index";
import { AuthenticatedUser } from "../auth";
import { db, now } from "../db";
import { json, badRequest } from "../responses";
import { parseBody } from "../validation";
import { getRelayStatus } from "../services/relay";
import { verifyAndSettle } from "../services/reconciliation";

export async function submitted(
  request: Request,
  env: Env,
  _user: AuthenticatedUser | null,
  params: Record<string, string>
): Promise<Response> {
  const attemptId = params["param0"];
  if (!attemptId) return badRequest({ error: "INVALID_ID", message: "Attempt ID required." });

  const body = await parseBody(request);
  if (!body || typeof body !== "object") {
    return badRequest({ error: "INVALID_BODY", message: "Request body is required." });
  }

  const { relayRequestId, originChainId, originCurrency, payerWallet } = body as Record<string, unknown>;

  if (!relayRequestId || typeof relayRequestId !== "string") {
    return badRequest({ error: "INVALID_RELAY_ID", message: "relayRequestId is required." });
  }

  const timestamp = now();

  // Update attempt with Relay details and transition to PROCESSING
  const result = await db(env)
    .prepare(
      `UPDATE payment_attempts
       SET relay_request_id = ?,
           origin_chain_id = ?,
           origin_currency = ?,
           payer_wallet = ?,
           status = 'SUBMITTED',
           updated_at = ?
       WHERE id = ? AND status = 'CREATED'`
    )
    .bind(
      relayRequestId,
      originChainId ? Number(originChainId) : null,
      originCurrency ? String(originCurrency) : null,
      payerWallet ? String(payerWallet) : null,
      timestamp,
      attemptId
    )
    .run();

  if (result.meta.changes === 0) {
    return badRequest({ error: "INVALID_ATTEMPT", message: "Attempt not found or already submitted." });
  }

  // Also transition the payment request to PROCESSING
  await db(env)
    .prepare(
      `UPDATE payment_requests
       SET status = 'PROCESSING', updated_at = ?
       WHERE id = (
         SELECT payment_request_id FROM payment_attempts WHERE id = ?
       ) AND status = 'RESERVED'`
    )
    .bind(timestamp, attemptId)
    .run();

  return json({ status: "SUBMITTED" });
}

export async function status(
  _request: Request,
  env: Env,
  _user: AuthenticatedUser | null,
  params: Record<string, string>
): Promise<Response> {
  const attemptId = params["param0"];
  if (!attemptId) return badRequest({ error: "INVALID_ID", message: "Attempt ID required." });

  const attempt = await db(env)
    .prepare("SELECT * FROM payment_attempts WHERE id = ?")
    .bind(attemptId)
    .first<{
      id: string;
      payment_request_id: string;
      relay_request_id: string | null;
      status: string;
      payer_wallet: string;
    }>();

  if (!attempt) {
    return badRequest({ error: "NOT_FOUND", message: "Attempt not found." });
  }

  // If we have a Relay request ID, reconcile with provider
  if (attempt.relay_request_id) {
    const relayStatus = await getRelayStatus(attempt.relay_request_id, env);

    if (relayStatus) {
      // Map to our internal status and verify settlement
      await verifyAndSettle(env, attempt.id, attempt.payment_request_id, relayStatus);
    }
  }

  // Return current state
  const updated = await db(env)
    .prepare("SELECT status FROM payment_attempts WHERE id = ?")
    .bind(attemptId)
    .first<{ status: string }>();

  return json({
    status: updated?.status ?? attempt.status,
  });
}
