import { Env } from "./index";

export type AuthenticatedUser = {
  privyUserId: string;
};

/**
 * Verify the Privy access token from the Authorization header.
 * Returns the authenticated user or null if invalid/missing.
 *
 * Stub for Phase 0 — will be wired to @privy-io/node in Phase 1.
 */
export async function requireUser(
  request: Request,
  env: Env
): Promise<AuthenticatedUser | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7);
  if (!token) return null;

  // TODO Phase 1: Verify with Privy SDK
  // const verified = await verifyPrivyToken(token, env);
  // return { privyUserId: verified.userId };

  // Stub: for now, return null to force auth failures
  // In Phase 1, this will be replaced with real Privy verification
  if (env.ENVIRONMENT === "development") {
    // Allow a dev bypass so we can build UI before Privy is wired
    console.log("Auth stub: token present but not verified (Phase 1 pending)");
    return null;
  }

  return null;
}
