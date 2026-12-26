export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>,
): Response {
  return json(status, {
    error: { code, message, ...(details ? { details } : {}) },
  });
}
