import { Env } from "../index";

/**
 * Relay service adapter.
 *
 * All Relay-specific API calls live here.
 * Phase 0 stub — will be wired to Relay SDK in Phase 2.
 */

export interface RelayQuoteParams {
  user: string;
  originChainId: number;
  originCurrency: string;
  destinationChainId: number;
  destinationCurrency: string;
  amount: string;
  tradeType: "EXACT_OUTPUT";
  recipient: string;
  refundTo: string;
}

export interface RelayStatusResult {
  status: string;
  destinationTxHash?: string;
  originTxHash?: string;
  details?: Record<string, unknown>;
}

const RELAY_API_BASE = "https://api.relay.link";

/**
 * Request a quote from Relay.
 */
export async function getRelayQuote(
  params: RelayQuoteParams,
  _env: Env
): Promise<Record<string, unknown> | null> {
  // TODO Phase 2: call Relay Quote v2 API
  console.log("Relay stub: getRelayQuote", params);
  return null;
}

/**
 * Query the status of a Relay request.
 */
export async function getRelayStatus(
  relayRequestId: string,
  env: Env
): Promise<RelayStatusResult | null> {
  const url = `${RELAY_API_BASE}/v2/requests/${relayRequestId}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${env.RELAY_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error(`Relay status error: ${response.status}`);
      return null;
    }

    const data = (await response.json()) as Record<string, unknown>;
    return {
      status: String(data.status ?? "unknown"),
      destinationTxHash: data.destinationTxHash as string | undefined,
      originTxHash: data.originTxHash as string | undefined,
      details: data,
    };
  } catch (err) {
    console.error("Relay status fetch failed:", err);
    return null;
  }
}
