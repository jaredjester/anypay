/**
 * Input validation helpers.
 */

const HANDLE_RE = /^[a-z][a-z0-9_]{2,23}$/;
const DISPLAY_NAME_MIN = 1;
const DISPLAY_NAME_MAX = 50;
const NOTE_MAX = 120;
const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

export function validateHandle(handle: unknown): string | null {
  if (typeof handle !== "string") return "Handle is required.";
  if (!HANDLE_RE.test(handle)) {
    return "Handle must be 3-24 characters: lowercase letters, numbers, underscores only.";
  }
  return null;
}

export function validateDisplayName(name: unknown): string | null {
  if (typeof name !== "string") return "Display name is required.";
  const trimmed = name.trim();
  if (trimmed.length < DISPLAY_NAME_MIN || trimmed.length > DISPLAY_NAME_MAX) {
    return `Display name must be ${DISPLAY_NAME_MIN}-${DISPLAY_NAME_MAX} characters.`;
  }
  return null;
}

export function validateNote(note: unknown): string | null {
  if (note === undefined || note === null) return null;
  if (typeof note !== "string") return "Note must be a string.";
  if (note.length > NOTE_MAX) return `Note must be ${NOTE_MAX} characters or fewer.`;
  return null;
}

export function validateAmount(amount: unknown, maxUsd: number): string | null {
  if (typeof amount !== "string" && typeof amount !== "number") {
    return "Amount is required.";
  }
  const str = String(amount);
  // Must look like dollars.cents with at most 2 decimal places
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return "Amount must be a valid dollar amount (e.g. 25.00).";
  }
  const value = parseFloat(str);
  if (isNaN(value) || value < 1.0) {
    return "Minimum amount is $1.00.";
  }
  if (value > maxUsd) {
    return `Maximum amount is $${maxUsd.toFixed(2)}.`;
  }
  return null;
}

export function validateEvmAddress(address: unknown): string | null {
  if (typeof address !== "string") return "Wallet address is required.";
  if (!EVM_ADDRESS_RE.test(address)) return "Invalid wallet address.";
  return null;
}

/**
 * Convert a USD decimal string into atomic USDC units (6 decimals).
 * "$25.00" → 25_000_000
 */
export function usdToAtomic(usd: string): number {
  const parts = usd.split(".");
  const dollars = parts[0] ?? "0";
  let cents = parts[1] ?? "";
  // Pad cents to exactly 2 digits, then append 4 zeros for 6 decimal places
  cents = cents.padEnd(2, "0");
  const atomicStr = dollars + cents + "0000";
  return parseInt(atomicStr, 10);
}

/**
 * Parse request body as JSON, returning null on failure.
 */
export async function parseBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
