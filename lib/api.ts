// Server-only data layer for the public site's backend public API.
// Every cached function uses Next 16's Cache Components (`use cache` + `cacheLife`
// + `cacheTag`) with a 5-minute revalidate window. Results are plain, serializable
// discriminated unions so callers can tell a 404 apart from an API outage.

import dns from "node:dns";
import http from "node:http";
import https from "node:https";

import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { safeRedirectTarget } from "@/lib/redirect";

type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; kind: "not-found"; message: string }
  | { ok: false; kind: "error"; message: string };

export function firstApiError(...results: ApiResult<unknown>[]): string | undefined {
  for (const result of results) {
    if (!result.ok) return result.message;
  }
  return undefined;
}

export type SiteCompany = {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  address: string;
  addressLine1?: string;
  addressLine2?: string;
  region?: string;
  mapQuery?: string;
  gstin?: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  url: string;
};

type SiteInfo = {
  company: SiteCompany;
  socials: Record<string, unknown>;
  analytics: Record<string, unknown>;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  short: string;
  blurb: string;
  sortIndex: number;
};

export type Industry = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  sortIndex: number;
  productSlugs: string[];
};

type ProductCategoryRef = {
  slug: string;
  name: string;
  short: string;
};

export type ProductCard = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  image: string;
  imageTone: string | null;
  category: ProductCategoryRef;
  sortIndex: number;
};

type SpecRow = {
  label: string;
  value: string;
  sortIndex: number;
};

export type SpecGroup = {
  title: string;
  sortIndex: number;
  rows: SpecRow[];
};

export type SpecTableData = {
  title: string | null;
  columns: string[];
  rows: string[][];
  note: string | null;
  sortIndex: number;
};

type ProductVariant = {
  id: string;
  variantKey: string;
  name: string;
  group: string | null;
  description: string;
  features: string[];
  image: string | null;
  note: string | null;
  sortIndex: number;
  specGroups: SpecGroup[];
  specTables: SpecTableData[];
};

type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  intro: string[];
  highlights: string[];
  facts: { label: string; value: string }[];
  applications: string[];
  image: string;
  imageTone: string | null;
  altImage: string | null;
  closeNote: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  sortIndex: number;
  updatedAt: string;
  category: {
    id: string;
    slug: string;
    name: string;
    short: string;
    blurb: string;
  };
  variants: ProductVariant[];
  images: { url: string; alt: string | null; sortIndex: number }[];
  industries: { slug: string; name: string }[];
};

export type PageContent = {
  slug: string;
  title: string;
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
};

type RedirectEntry = {
  toPath: string;
  statusCode: number;
};

export type EnquiryPayload = {
  name: string;
  company?: string;
  phone: string;
  email?: string;
  productId?: string;
  message: string;
  sourcePage?: string;
  turnstileToken?: string;
  website?: string;
};

const FETCH_TIMEOUT_MS = 5000;

function apiUrl(path: string): string {
  const base = (process.env.API_URL || "http://localhost:4000").replace(/\/+$/, "");
  return `${base}${path}`;
}

// Hostinger's internal DNS resolves the API's custom domain to an internal IP
// where :443 refuses connections (ECONNREFUSED). Setting API_HOST_IP pins the
// TCP connection to the known public IP while keeping the URL hostname for
// Host/SNI, so the same certificate validates.
const API_HOST_IP = (process.env.API_HOST_IP || "").trim();
const API_HOSTNAME = (() => {
  try {
    return new URL(apiUrl("/")).hostname;
  } catch {
    return "";
  }
})();

function pinnedLookup(
  hostname: string,
  options: dns.LookupOptions,
  callback: (err: NodeJS.ErrnoException | null, address: string | dns.LookupAddress[], family?: number) => void,
): void {
  if (API_HOST_IP && hostname === API_HOSTNAME) {
    const family = API_HOST_IP.includes(":") ? 6 : 4;
    if ("all" in options && options.all) {
      callback(null, [{ address: API_HOST_IP, family }]);
      return;
    }
    callback(null, API_HOST_IP, family);
    return;
  }
  dns.lookup(hostname, options, callback as never);
}

type RawResponse = { status: number; text: string };

function rawRequest(
  url: URL,
  options: { method?: string; headers?: Record<string, string>; body?: string; timeoutMs?: number },
): Promise<RawResponse> {
  const timeout = options.timeoutMs ?? FETCH_TIMEOUT_MS;
  return new Promise((resolve, reject) => {
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request(
      url,
      {
        method: options.method ?? "GET",
        headers: options.headers,
        timeout,
        ...(API_HOST_IP ? { lookup: pinnedLookup as unknown as typeof dns.lookup } : {}),
        ...(url.protocol === "https:" ? { servername: url.hostname } : {}),
      },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          text += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode ?? 0, text }));
      },
    );
    req.on("timeout", () => req.destroy(new Error(`request timed out after ${timeout}ms`)));
    req.on("error", reject);
    if (options.body !== undefined) req.write(options.body);
    req.end();
  });
}

async function requestJson<T>(path: string): Promise<ApiResult<T>> {
  try {
    const res = await rawRequest(new URL(apiUrl(path)), {
      headers: { Accept: "application/json" },
    });
    if (res.status === 404) {
      return { ok: false, kind: "not-found", message: "Not found." };
    }
    if (res.status < 200 || res.status > 299) {
      return {
        ok: false,
        kind: "error",
        message: `The catalogue service returned an error (${res.status}).`,
      };
    }
    const data = JSON.parse(res.text) as T;
    return { ok: true, data };
  } catch (error) {
    // Never swallow the failure silently: without this the deployed app shows
    // the catalogue error state with an empty runtime log.
    console.error(
      `[public-api] ${apiUrl(path)} failed:`,
      error,
      "cause:",
      error instanceof Error ? (error as Error & { cause?: unknown }).cause : undefined,
    );
    return {
      ok: false,
      kind: "error",
      message: "The catalogue service is temporarily unavailable.",
    };
  }
}

async function fetchAllProductPages(params: {
  category?: string;
  q?: string;
}): Promise<ApiResult<ProductCard[]>> {
  const items: ProductCard[] = [];
  let cursor: string | null = null;
  const seenCursors = new Set<string>();

  for (let page = 0; page < 50; page += 1) {
    const query = new URLSearchParams();
    query.set("limit", "100");
    if (params.category) query.set("category", params.category);
    if (params.q) query.set("q", params.q);
    if (cursor) query.set("cursor", cursor);

    const result = await requestJson<{ items: ProductCard[]; nextCursor: string | null }>(
      `/api/v1/public/products?${query.toString()}`,
    );
    if (!result.ok) return result;

    items.push(...result.data.items);
    const next = result.data.nextCursor;
    if (!next || seenCursors.has(next)) break;
    seenCursors.add(next);
    cursor = next;
  }

  return { ok: true, data: items };
}

export async function getSite(): Promise<ApiResult<SiteInfo>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("site");
  return requestJson<SiteInfo>("/api/v1/public/site");
}

export async function getCategories(): Promise<ApiResult<Category[]>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("catalogue");
  const result = await requestJson<{ items: Category[] }>("/api/v1/public/categories");
  if (!result.ok) return result;
  return { ok: true, data: result.data.items };
}

export async function getIndustries(): Promise<ApiResult<Industry[]>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("industries");
  const result = await requestJson<{ items: Industry[] }>("/api/v1/public/industries");
  if (!result.ok) return result;
  return { ok: true, data: result.data.items };
}

export async function getProducts(params: {
  category?: string;
  q?: string;
} = {}): Promise<ApiResult<ProductCard[]>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("products", "catalogue");
  return fetchAllProductPages(params);
}

export async function getAllProducts(): Promise<ApiResult<ProductCard[]>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("products", "catalogue");
  return fetchAllProductPages({});
}

export async function getProduct(slug: string): Promise<ApiResult<ProductDetail>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("products", `product:${slug}`);
  return requestJson<ProductDetail>(`/api/v1/public/products/${encodeURIComponent(slug)}`);
}

export async function getPage(slug: string): Promise<ApiResult<PageContent>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("pages");
  return requestJson<PageContent>(`/api/v1/public/pages/${encodeURIComponent(slug)}`);
}

// Used only as a safety net when rendering a miss (proxy.ts performs the real
// 301 before the page renders). A short cached lookup keeps the check safe in
// Cache Components.
export async function getRedirect(path: string): Promise<ApiResult<RedirectEntry>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("catalogue");
  return requestJson<RedirectEntry>(
    `/api/v1/public/redirects?path=${encodeURIComponent(path)}`,
  );
}

// Shared by dynamic routes when the API reports not-found: honour a backend
// redirect row for the old path, otherwise render the 404.
export async function redirectIfMoved(path: string): Promise<never> {
  const redirectResult = await getRedirect(path);
  const target = redirectResult.ok
    ? safeRedirectTarget(redirectResult.data.toPath, "http://localhost")
    : null;
  if (target) redirect(`${target.pathname}${target.search}${target.hash}`);
  notFound();
}

type EnquiryForwardResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; status: 502; body: { error: { code: "UPSTREAM_ERROR"; message: string } } };

// Not cached: enquiry posts are request-time only. Callers (the route handler)
// pass through the backend status and body verbatim.
export async function forwardEnquiry(
  payload: EnquiryPayload,
  forwardedFor?: string | null,
): Promise<EnquiryForwardResult> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (forwardedFor) headers["x-forwarded-for"] = forwardedFor;

    const res = await rawRequest(new URL(apiUrl("/api/v1/public/enquiries")), {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      timeoutMs: 10000,
    });

    const text = res.text;
    let body: unknown;
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = {
        error: {
          code: "UPSTREAM_ERROR",
          message: "The enquiry service returned an unexpected response.",
        },
      };
    }
    return { ok: true, status: res.status, body };
  } catch {
    return {
      ok: false,
      status: 502,
      body: {
        error: {
          code: "UPSTREAM_ERROR",
          message: "Could not reach the enquiry service. Please try again or call us.",
        },
      },
    };
  }
}
