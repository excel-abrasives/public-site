import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";

const ALLOWED_TAG = /^(site|catalogue|products|industries|pages|product:[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const MAX_TAGS = 10;
const ALLOWED_KEYS = new Set(["tags"]);

function json(
  status: number,
  body: unknown,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function error(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>,
): Response {
  return json(status, {
    error: { code, message, ...(details ? { details } : {}) },
  });
}

function secretMatches(provided: string | null, expected: string): boolean {
  if (provided === null) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function POST(request: Request): Promise<Response> {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) {
    return error(503, "REVALIDATE_DISABLED", "Revalidation is not configured.");
  }

  if (!secretMatches(request.headers.get("x-revalidate-secret"), expected)) {
    return error(401, "UNAUTHORIZED", "Invalid revalidate secret.");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return error(400, "VALIDATION_FAILED", "Invalid JSON request body.", {
      body: "Invalid JSON",
    });
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return error(400, "VALIDATION_FAILED", "Request body must be a JSON object.", {
      body: "Must be a JSON object",
    });
  }

  const input = raw as Record<string, unknown>;
  const details: Record<string, string> = {};

  for (const key of Object.keys(input)) {
    if (!ALLOWED_KEYS.has(key)) {
      details[key] = "Unknown field";
    }
  }

  const rawTags = input.tags;
  let tags: string[] = [];

  if (!Array.isArray(rawTags)) {
    details.tags = "Must be an array of 1 to 10 tags";
  } else if (rawTags.length < 1 || rawTags.length > MAX_TAGS) {
    details.tags = `Must contain between 1 and ${MAX_TAGS} tags`;
  } else {
    rawTags.forEach((tag, index) => {
      if (typeof tag !== "string") {
        details[`tags.${index}`] = "Must be a string";
      } else if (!ALLOWED_TAG.test(tag)) {
        details[`tags.${index}`] = "Tag is not allowed";
      }
    });
    tags = rawTags as string[];
  }

  if (Object.keys(details).length > 0) {
    return error(400, "VALIDATION_FAILED", "Invalid revalidation request.", details);
  }

  const errors: Array<{ tag: string; message: string }> = [];
  const productsPath = tags
    .filter((tag) => tag.startsWith("product:"))
    .map((tag) => tag.slice("product:".length));
  const productSlugs = productsPath.filter((s) => s.length > 0);

  // Expire each cache tag so the next request re-fetches from the backend.
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch (err) {
      errors.push({ tag, message: err instanceof Error ? err.message : String(err) });
    }
  }

  // Also purge product detail paths so dynamic product pages are evicted even if
  // a tag match was missed (e.g. a detail page cached without its product:<slug> tag).
  for (const slug of productSlugs) {
    try {
      revalidatePath(`/products/${slug}`);
    } catch (err) {
      errors.push({ tag: `product:${slug}`, message: err instanceof Error ? err.message : String(err) });
    }
  }

  const ok = errors.length === 0;
  return json(ok ? 200 : 500, {
    revalidated: ok,
    tags,
    errors: errors.length > 0 ? errors : undefined,
    now: Date.now(),
  });
}
