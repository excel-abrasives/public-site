import type { EnquiryPayload } from "@/lib/api";
import { forwardEnquiry } from "@/lib/api";

const ALLOWED_KEYS = new Set([
  "name",
  "company",
  "phone",
  "email",
  "productId",
  "message",
  "sourcePage",
  "turnstileToken",
  "website",
  "quantity",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonError(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>,
): Response {
  return new Response(
    JSON.stringify({ error: { code, message, ...(details ? { details } : {}) } }),
    {
      status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    },
  );
}

export async function POST(request: Request): Promise<Response> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const length = Number(contentLength);
    if (Number.isFinite(length) && length > 32768) {
      return jsonError(413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
    }
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Invalid JSON request body.");
  }
  if (text.length > 32768) {
    return jsonError(413, "PAYLOAD_TOO_LARGE", "Request body is too large.");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Invalid JSON request body.");
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return jsonError(400, "VALIDATION_ERROR", "Request body must be a JSON object.");
  }

  const input = raw as Record<string, unknown>;
  const details: Record<string, string> = {};

  for (const key of Object.keys(input)) {
    if (!ALLOWED_KEYS.has(key)) {
      details[key] = "Unknown field";
    }
  }

  const readString = (key: string): string | undefined => {
    const value = input[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "string") {
      details[key] = "Must be a string";
      return undefined;
    }
    return value.trim();
  };

  const name = readString("name") ?? "";
  const company = readString("company") ?? "";
  const phone = readString("phone") ?? "";
  const email = readString("email") ?? "";
  const productId = readString("productId") ?? "";
  const message = readString("message") ?? "";
  const sourcePage = readString("sourcePage") ?? "";
  const turnstileToken = readString("turnstileToken") ?? "";
  const website = readString("website") ?? "";
  const quantity = readString("quantity") ?? "";

  if (!name) details.name = "Name is required";
  else if (name.length > 200) details.name = "Name is too long";

  if (!phone) details.phone = "Phone is required";
  else if (phone.length > 50) details.phone = "Phone is too long";

  if (!message) details.message = "Message is required";
  else if (message.length > 5000) details.message = "Message is too long";

  if (email) {
    if (email.length > 200) details.email = "Email is too long";
    else if (!EMAIL_PATTERN.test(email)) details.email = "Invalid email address";
  }

  if (company.length > 200) details.company = "Company is too long";
  if (productId.length > 100) details.productId = "Invalid product";
  if (sourcePage.length > 300) details.sourcePage = "Source page is too long";
  if (turnstileToken.length > 4096) details.turnstileToken = "Invalid token";
  if (website.length > 200) details.website = "Invalid value";
  if (quantity.length > 100) details.quantity = "Quantity is too long";

  if (Object.keys(details).length > 0) {
    return jsonError(400, "VALIDATION_ERROR", "Please check the highlighted fields.", details);
  }

  const composedMessage = quantity
    ? `Quantity: ${quantity}\n\n${message}`
    : message;

  const payload: EnquiryPayload = {
    name,
    phone,
    message: composedMessage,
    website,
  };
  if (company) payload.company = company;
  if (email) payload.email = email;
  if (productId) payload.productId = productId;
  if (sourcePage) payload.sourcePage = sourcePage;
  if (turnstileToken) payload.turnstileToken = turnstileToken;

  const result = await forwardEnquiry(
    payload,
    request.headers.get("x-forwarded-for"),
  );

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
