/// <reference types="@cloudflare/workers-types" />

import { handleApi } from "./router";

export interface Env {
  DB: D1Database;
  PRIVY_APP_ID: string;
  PRIVY_APP_SECRET: string;
  PRIVY_JWT_VERIFICATION_KEY?: string;
  RELAY_API_KEY: string;
  RELAY_REFERRER?: string;
  APP_FEE_BPS: string;
  SETTLEMENT_CHAIN_ID: string;
  SETTLEMENT_TOKEN: string;
  MAX_PAYMENT_USD: string;
  APP_ORIGIN: string;
  ENVIRONMENT: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }

    // SPA fallback — assets.not_found_handling handles this in production,
    // but during dev we serve index.html for non-API routes.
    return new Response("Not found", { status: 404 });
  },
};
