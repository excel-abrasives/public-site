import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { safeRedirectTarget } from "@/lib/redirect";

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function apiBase(): string {
  return (process.env.API_URL || "http://localhost:4000").replace(/\/+$/, "");
}

/**
 * Backend redirect table lookup for old product/page slugs. Returns the real
 * 301 (Next's redirect()/permanentRedirect() only emit 307/308).
 */
export async function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  if (pathname === "/products" || pathname === "/pages") {
    return NextResponse.next();
  }

  try {
    const res = await fetch(
      `${apiBase()}/api/v1/public/redirects?path=${encodeURIComponent(pathname)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(1500),
        cache: "no-store",
      },
    );
    if (!res.ok) return NextResponse.next();

    const data = (await res.json()) as { toPath?: unknown; statusCode?: unknown };
    if (typeof data.toPath !== "string" || !data.toPath) return NextResponse.next();

    const target = safeRedirectTarget(data.toPath, request.url);
    if (
      !target ||
      target.origin !== request.nextUrl.origin ||
      !target.pathname.startsWith("/")
    ) {
      return NextResponse.next();
    }

    const status =
      typeof data.statusCode === "number" && REDIRECT_STATUSES.has(data.statusCode)
        ? data.statusCode
        : 301;

    return NextResponse.redirect(target, status);
  } catch {
    // API down or timed out: let the page render its own 404/error state.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/products/:path*", "/pages/:path*"],
};
