/**
 * Standard JSON response helpers.
 */

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function badRequest(details: { error: string; message: string }): Response {
  return json(details, 400);
}

export function unauthorized(): Response {
  return json({ error: "UNAUTHORIZED", message: "Authentication required." }, 401);
}

export function forbidden(): Response {
  return json({ error: "FORBIDDEN", message: "You do not have access to this resource." }, 403);
}

export function notFound(): Response {
  return json({ error: "NOT_FOUND", message: "Resource not found." }, 404);
}

export function conflict(error: string, message: string): Response {
  return json({ error, message }, 409);
}

export function methodNotAllowed(): Response {
  return json({ error: "METHOD_NOT_ALLOWED", message: "Method not allowed." }, 405);
}
