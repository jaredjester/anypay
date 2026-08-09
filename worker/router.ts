import { Env } from "./index";
import { json, notFound, unauthorized } from "./responses";
import { requireUser, AuthenticatedUser } from "./auth";
import * as me from "./routes/me";
import * as paymentRequests from "./routes/paymentRequests";
import * as paymentAttempts from "./routes/paymentAttempts";
import * as publicRoutes from "./routes/public";

type RouteHandler = (
  request: Request,
  env: Env,
  user: AuthenticatedUser | null,
  params: Record<string, string>
) => Promise<Response>;

interface Route {
  method: string;
  pattern: RegExp;
  auth: boolean;
  handler: RouteHandler;
}

const routes: Route[] = [
  // Health
  {
    method: "GET",
    pattern: /^\/api\/health$/,
    auth: false,
    handler: async () => json({ ok: true }),
  },

  // Current user
  { method: "GET", pattern: /^\/api\/me$/, auth: true, handler: me.get },
  { method: "POST", pattern: /^\/api\/me$/, auth: true, handler: me.create },

  // Payment requests (authenticated)
  {
    method: "GET",
    pattern: /^\/api\/payment-requests$/,
    auth: true,
    handler: paymentRequests.list,
  },
  {
    method: "POST",
    pattern: /^\/api\/payment-requests$/,
    auth: true,
    handler: paymentRequests.create,
  },
  {
    method: "POST",
    pattern: /^\/api\/payment-requests\/([^/]+)\/cancel$/,
    auth: true,
    handler: paymentRequests.cancel,
  },

  // Payment attempts
  {
    method: "GET",
    pattern: /^\/api\/payment-attempts\/([^/]+)\/status$/,
    auth: false,
    handler: paymentAttempts.status,
  },
  {
    method: "POST",
    pattern: /^\/api\/payment-attempts\/([^/]+)\/submitted$/,
    auth: false,
    handler: paymentAttempts.submitted,
  },

  // Public routes
  {
    method: "GET",
    pattern: /^\/api\/public\/payment-requests\/([^/]+)$/,
    auth: false,
    handler: publicRoutes.getRequest,
  },
  {
    method: "POST",
    pattern: /^\/api\/public\/payment-requests\/([^/]+)\/reserve$/,
    auth: false,
    handler: publicRoutes.reserve,
  },
];

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  // CORS preflight
  if (method === "OPTIONS") {
    return corsResponse(new Response(null, { status: 204 }));
  }

  for (const route of routes) {
    if (route.method !== method) continue;

    const match = url.pathname.match(route.pattern);
    if (!match) continue;

    let user: AuthenticatedUser | null = null;

    if (route.auth) {
      const authResult = await requireUser(request, env);
      if (!authResult) {
        return corsResponse(unauthorized());
      }
      user = authResult;
    }

    const params: Record<string, string> = {};
    // Extract named groups from regex match
    match.slice(1).forEach((val, i) => {
      params[`param${i}`] = val;
    });

    try {
      const response = await route.handler(request, env, user, params);
      return corsResponse(response);
    } catch (err) {
      console.error("Route error:", err);
      return corsResponse(
        json({ error: "INTERNAL_ERROR", message: "An unexpected error occurred." }, 500)
      );
    }
  }

  return corsResponse(notFound());
}

function corsResponse(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
