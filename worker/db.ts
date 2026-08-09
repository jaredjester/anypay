/// <reference types="@cloudflare/workers-types" />

/**
 * D1 database helpers.
 */

export function db(env: { DB: D1Database }): D1Database {
  return env.DB;
}

/**
 * Generate a cryptographically random ID for primary keys.
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Generate a public slug with sufficient entropy to resist guessing.
 * Uses base62 encoding of random bytes.
 */
export function generateSlug(length = 10): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i]! % chars.length];
  }
  return result;
}

/**
 * Current UTC timestamp as ISO string.
 */
export function now(): string {
  return new Date().toISOString();
}
