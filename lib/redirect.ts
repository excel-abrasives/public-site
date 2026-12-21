/**
 * Accepts only same-origin absolute paths (e.g. "/products/foo"). Rejects
 * protocol-relative ("//evil"), scheme URLs, and backslashes.
 */
export function safeRedirectTarget(toPath: unknown, base: string): URL | null {
  if (typeof toPath !== "string" || !toPath) return null;
  if (!toPath.startsWith("/") || toPath.startsWith("//") || toPath.includes("\\")) {
    return null;
  }
  try {
    const target = new URL(toPath, base);
    const origin = new URL(base).origin;
    if (target.origin !== origin || !target.pathname.startsWith("/")) return null;
    return target;
  } catch {
    return null;
  }
}
