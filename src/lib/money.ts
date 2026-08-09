/**
 * Monetary utilities.
 *
 * All internal money is handled in atomic USDC units (6 decimal places).
 * Never use floating-point for authoritative calculations.
 */

const USDC_FACTOR = 1_000_000; // 10^6

/**
 * Convert a USD decimal string ("25.00") to atomic units (25_000_000).
 */
export function usdToAtomic(usd: string): number {
  const parts = usd.split(".");
  const dollars = parts[0] ?? "0";
  let cents = parts[1] ?? "";
  cents = cents.padEnd(2, "0");
  return parseInt(dollars + cents + "0000", 10);
}

/**
 * Convert atomic USDC units to a display string ("25.00").
 */
export function atomicToUsd(atomic: number | string): string {
  const value = typeof atomic === "string" ? parseInt(atomic, 10) : atomic;
  return (value / USDC_FACTOR).toFixed(2);
}

/**
 * Format a number as USD for display ($1,234.56).
 */
export function formatUsd(amount: number | string): string {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

/**
 * Format atomic USDC as display currency.
 */
export function formatAtomicUsd(atomic: number): string {
  return formatUsd(atomic / USDC_FACTOR);
}

/**
 * Parse a money input string, stripping non-numeric chars except ".".
 */
export function sanitizeMoneyInput(input: string): string {
  // Remove everything except digits and dots
  let cleaned = input.replace(/[^0-9.]/g, "");

  // Only allow one decimal point
  const parts = cleaned.split(".");
  if (parts.length > 2) {
    cleaned = (parts[0] ?? "") + "." + parts.slice(1).join("");
  }

  // Max 2 decimal places
  if (parts.length === 2 && parts[1] && parts[1].length > 2) {
    cleaned = (parts[0] ?? "") + "." + (parts[1]?.slice(0, 2) ?? "");
  }

  return cleaned;
}

/**
 * Validate a dollar amount string.
 */
export function isValidUsdAmount(value: string, min = 1, max = 1000): boolean {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return false;
  const num = parseFloat(value);
  return !isNaN(num) && num >= min && num <= max;
}
