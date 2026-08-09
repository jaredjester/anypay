import { Env } from "../index";
import { AuthenticatedUser } from "../auth";
import { db, generateId, generateSlug, now } from "../db";
import { json, badRequest } from "../responses";
import { validateAmount, validateNote, usdToAtomic, parseBody } from "../validation";

export async function create(
  request: Request,
  env: Env,
  user: AuthenticatedUser | null
): Promise<Response> {
  if (!user) return badRequest({ error: "UNAUTHORIZED", message: "Auth required." });

  const body = await parseBody(request);
  if (!body || typeof body !== "object") {
    return badRequest({ error: "INVALID_BODY", message: "Request body is required." });
  }

  const { amount, note } = body as Record<string, unknown>;

  const maxUsd = parseInt(env.MAX_PAYMENT_USD || "1000", 10);
  const amountErr = validateAmount(amount, maxUsd);
  if (amountErr) return badRequest({ error: "INVALID_AMOUNT", message: amountErr });

  const noteErr = validateNote(note);
  if (noteErr) return badRequest({ error: "INVALID_NOTE", message: noteErr });

  const amountAtomic = usdToAtomic(String(amount));

  // Get the creator's user record
  const creator = await db(env)
    .prepare("SELECT id FROM users WHERE privy_user_id = ?")
    .bind(user.privyUserId)
    .first<{ id: string }>();

  if (!creator) {
    return badRequest({ error: "NO_PROFILE", message: "Create a profile first." });
  }

  const id = generateId();
  const slug = generateSlug(10);
  const timestamp = now();

  await db(env)
    .prepare(
      `INSERT INTO payment_requests (id, creator_user_id, public_slug, amount_usdc_atomic, note, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?)`
    )
    .bind(id, creator.id, slug, amountAtomic, note ? String(note) : null, timestamp, timestamp)
    .run();

  return json(
    {
      id,
      slug,
      amount: String(amount),
      status: "OPEN",
      url: `/p/${slug}`,
    },
    201
  );
}

export async function list(
  _request: Request,
  env: Env,
  user: AuthenticatedUser | null
): Promise<Response> {
  if (!user) return badRequest({ error: "UNAUTHORIZED", message: "Auth required." });

  const creator = await db(env)
    .prepare("SELECT id FROM users WHERE privy_user_id = ?")
    .bind(user.privyUserId)
    .first<{ id: string }>();

  if (!creator) {
    return json({ requests: [] });
  }

  const rows = await db(env)
    .prepare(
      `SELECT id, public_slug, amount_usdc_atomic, note, status, created_at
       FROM payment_requests
       WHERE creator_user_id = ?
       ORDER BY created_at DESC
       LIMIT 20`
    )
    .bind(creator.id)
    .all();

  const requests = ((rows.results ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: r.id,
    slug: r.public_slug,
    amount: (Number(r.amount_usdc_atomic) / 1_000_000).toFixed(2),
    note: r.note,
    status: r.status,
    createdAt: r.created_at,
  }));

  return json({ requests });
}

export async function cancel(
  _request: Request,
  env: Env,
  user: AuthenticatedUser | null,
  params: Record<string, string>
): Promise<Response> {
  if (!user) return badRequest({ error: "UNAUTHORIZED", message: "Auth required." });

  const requestId = params["param0"];
  if (!requestId) return badRequest({ error: "INVALID_ID", message: "Request ID required." });

  const creator = await db(env)
    .prepare("SELECT id FROM users WHERE privy_user_id = ?")
    .bind(user.privyUserId)
    .first<{ id: string }>();

  if (!creator) return badRequest({ error: "NO_PROFILE", message: "Create a profile first." });

  // Only allow cancelling OPEN requests owned by this user
  const result = await db(env)
    .prepare(
      `UPDATE payment_requests SET status = 'CANCELLED', updated_at = ?
       WHERE id = ? AND creator_user_id = ? AND status = 'OPEN'`
    )
    .bind(now(), requestId, creator.id)
    .run();

  if (result.meta.changes === 0) {
    return badRequest({ error: "CANNOT_CANCEL", message: "Request cannot be cancelled." });
  }

  return json({ status: "CANCELLED" });
}
