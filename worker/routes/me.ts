import { Env } from "../index";
import { AuthenticatedUser } from "../auth";
import { db, generateId, now } from "../db";
import { json, badRequest, conflict } from "../responses";
import { validateHandle, validateDisplayName, parseBody } from "../validation";
import { getPrivyWalletAddress } from "../services/privy";

export async function get(
  _request: Request,
  env: Env,
  user: AuthenticatedUser | null
): Promise<Response> {
  if (!user) return badRequest({ error: "UNAUTHORIZED", message: "Auth required." });

  const existing = await db(env)
    .prepare("SELECT id, privy_user_id, handle, display_name, wallet_address, created_at FROM users WHERE privy_user_id = ?")
    .bind(user.privyUserId)
    .first<{ id: string; privy_user_id: string; handle: string; display_name: string; wallet_address: string; created_at: string }>();

  if (!existing) {
    return json({ profile: null });
  }

  return json({
    profile: {
      id: existing.id,
      handle: existing.handle,
      displayName: existing.display_name,
      walletAddress: existing.wallet_address,
      createdAt: existing.created_at,
    },
  });
}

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

  const { handle, displayName } = body as Record<string, unknown>;

  const handleErr = validateHandle(handle);
  if (handleErr) return badRequest({ error: "INVALID_HANDLE", message: handleErr });

  const nameErr = validateDisplayName(displayName);
  if (nameErr) return badRequest({ error: "INVALID_DISPLAY_NAME", message: nameErr });

  // Validate wallet belongs to this Privy user
  const walletAddress = await getPrivyWalletAddress(user.privyUserId, env);

  const id = generateId();
  const timestamp = now();

  try {
    await db(env)
      .prepare(
        `INSERT INTO users (id, privy_user_id, handle, display_name, wallet_address, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(id, user.privyUserId, handle, String(displayName).trim(), walletAddress, timestamp, timestamp)
      .run();
  } catch (err: unknown) {
    const msg = String(err);
    if (msg.includes("UNIQUE") && msg.includes("handle")) {
      return conflict("HANDLE_TAKEN", "That handle is already taken.");
    }
    if (msg.includes("UNIQUE") && msg.includes("privy_user_id")) {
      return conflict("PROFILE_EXISTS", "You already have a profile.");
    }
    throw err;
  }

  return json(
    {
      profile: {
        id,
        handle,
        displayName: String(displayName).trim(),
        walletAddress,
        createdAt: timestamp,
      },
    },
    201
  );
}
