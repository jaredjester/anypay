import { Env } from "../index";

/**
 * Privy service adapter.
 *
 * Phase 0 stub — will be wired to @privy-io/node in Phase 1.
 */

export async function getPrivyWalletAddress(
  privyUserId: string,
  _env: Env
): Promise<string> {
  // TODO Phase 1: fetch embedded wallet address from Privy API
  // const privy = createPrivyClient(env);
  // const user = await privy.getUser(privyUserId);
  // return user.wallet?.address ?? "";

  // Stub: return a placeholder
  console.log(`Privy stub: getPrivyWalletAddress(${privyUserId})`);
  return "0x0000000000000000000000000000000000000000";
}
