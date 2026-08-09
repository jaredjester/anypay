import { Env } from "../index";
import { AuthenticatedUser } from "../auth";
import { db, generateId, now } from "../db";
import { json, badRequest } from "../responses";
import { validateEvmAddress, parseBody } from "../validation";

export async function getRequest(
  _request: Request,
  env: Env,
  _user: AuthenticatedUser | null,
  params: Record<string, string>
): Promise<Response> {
  const slug = params["param0"];
  if (!slug) return badRequest({ error: "INVALID_SLUG", message: "Slug required." });

  const row = await db(env)
    .prepare(
      `SELECT pr.public_slug, pr.amount_usdc_atomic, pr.note, pr.status, pr.expires_at,
              u.display_name, u.handle
       FROM payment_requests pr
       JOIN users u ON pr.creator_user_id = u.id
       WHERE pr.public_slug = ?`
    )
    .bind(slug)
    .first<{
      public_slug: string;
      amount_usdc_atomic: number;
      note: string | null;
      status: string;
      expires_at: string | null;
      display_name: string;
      handle: string;
    }>();

  if (!row) {
    return badRequest({ error: "NOT_FOUND", message: "Payment request not found." });
  }

  return json({
    slug: row.public_slug,
    recipient: {
      displayName: row.display_name,
      handle: row.handle,
    },
    amount: (row.amount_usdc_atomic / 1_000_000).toFixed(2),
    note: row.note,
    status: row.status,
    expiresAt: row.expires_at,
  });
}

export async function reserve(
  request: Request,
  env: Env,
  _user: AuthenticatedUser | null,
  params: Record<string, string>
): Promise<Response> {
  const slug = params["param0"];
  if (!slug) return badRequest({ error: "INVALID_SLUG", message: "Slug required." });

  const body = await parseBody(request);
  if (!body || typeof body !== "object") {
    return badRequest({ error: "INVALID_BODY", message: "Request body is required." });
  }

  const { payerWallet } = body as Record<string, unknown>;
  const addrErr = validateEvmAddress(payerWallet);
  if (addrErr) return badRequest({ error: "INVALID_WALLET", message: addrErr });

  const settlementChainId = parseInt(env.SETTLEMENT_CHAIN_ID || "8453", 10);
  const settlementToken = env.SETTLEMENT_TOKEN || "";

  // Get the request and recipient wallet
  const reqRow = await db(env)
    .prepare(
      `SELECT pr.id, pr.amount_usdc_atomic, pr.status, pr.reserved_until,
              u.wallet_address
       FROM payment_requests pr
       JOIN users u ON pr.creator_user_id = u.id
       WHERE pr.public_slug = ?`
    )
    .bind(slug)
    .first<{
      id: string;
      amount_usdc_atomic: number;
      status: string;
      reserved_until: string | null;
      wallet_address: string;
    }>();

  if (!reqRow) {
    return badRequest({ error: "NOT_FOUND", message: "Payment request not found." });
  }

  // Conditional reservation: only reserve if OPEN or reservation expired
  const reservationDurationMinutes = 2;
  const reservationExpires = new Date(Date.now() + reservationDurationMinutes * 60 * 1000).toISOString();

  const result = await db(env)
    .prepare(
      `UPDATE payment_requests
       SET status = 'RESERVED', reserved_until = ?, updated_at = ?
       WHERE id = ?
         AND (
           status = 'OPEN'
           OR (status = 'RESERVED' AND reserved_until < ?)
         )`
    )
    .bind(reservationExpires, now(), reqRow.id, now())
    .run();

  if (result.meta.changes === 0) {
    return badRequest({
      error: "PAYMENT_REQUEST_UNAVAILABLE",
      message: "This payment request is no longer available.",
    });
  }

  // Create a payment attempt
  const attemptId = generateId();
  const timestamp = now();

  await db(env)
    .prepare(
      `INSERT INTO payment_attempts (id, payment_request_id, payer_wallet, origin_chain_id, origin_currency, status, created_at, updated_at)
       VALUES (?, ?, ?, 0, '', 'CREATED', ?, ?)`
    )
    .bind(attemptId, reqRow.id, payerWallet, timestamp, timestamp)
    .run();

  return json({
    attemptId,
    reservationExpiresAt: reservationExpires,
    paymentConstraints: {
      destinationChainId: settlementChainId,
      destinationCurrency: settlementToken,
      amountAtomic: String(reqRow.amount_usdc_atomic),
      recipient: reqRow.wallet_address,
    },
  });
}
