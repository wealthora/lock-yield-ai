import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.33.2";
import {
  canonicalRequestBytes,
  constantTimeHexEquals,
  hmacSha256Hex,
} from "../_shared/kitepay-signature.ts";

const MAX_BODY_BYTES = 32 * 1024;
const MAX_CLOCK_SKEW_SECONDS = 300;
const NONCE_TTL_SECONDS = 24 * 60 * 60;
const EVENT_ID_PATTERN = /^[A-Za-z0-9._:-]{8,128}$/;
const REFERENCE_PATTERN = /^[A-Za-z0-9._:-]{4,64}$/;
const NONCE_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/;

type EventAction = {
  action: "progress" | "confirm" | "release" | "fail" | "deposit_credit" | "deposit_reverse";
  targetStatus: "PENDING" | "PROCESSING" | "FAILED" | "CANCELLED" | null;
  direction: "withdrawal" | "deposit";
};

type WebhookPayload = {
  eventId: string;
  eventType: string;
  reference: string;
  amount: string;
  currency: string;
  externalReference?: string;
  failureReason?: string;
};

function jsonResponse(
  status: number,
  requestId: string,
  data: Record<string, unknown>,
): Response {
  return new Response(JSON.stringify({ requestId, ...data }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Request-Id": requestId,
    },
  });
}

function mapEvent(eventType: string): EventAction | null {
  switch (eventType) {
    case "withdrawal.processing":
      return { action: "progress", targetStatus: "PROCESSING", direction: "withdrawal" };
    case "withdrawal.completed":
      return { action: "confirm", targetStatus: null, direction: "withdrawal" };
    case "withdrawal.failed":
      return { action: "release", targetStatus: "FAILED", direction: "withdrawal" };
    case "withdrawal.cancelled":
      return { action: "release", targetStatus: "CANCELLED", direction: "withdrawal" };
    case "deposit.processing":
      return { action: "progress", targetStatus: "PROCESSING", direction: "deposit" };
    case "deposit.completed":
      return { action: "deposit_credit", targetStatus: null, direction: "deposit" };
    case "deposit.failed":
      return { action: "fail", targetStatus: "FAILED", direction: "deposit" };
    case "deposit.cancelled":
      return { action: "fail", targetStatus: "CANCELLED", direction: "deposit" };
    case "deposit.reversed":
      return { action: "deposit_reverse", targetStatus: null, direction: "deposit" };
    default:
      return null;
  }
}

function parsePayload(rawBody: string): WebhookPayload | null {
  let value: unknown;
  try {
    value = JSON.parse(rawBody);
  } catch {
    return null;
  }

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const payload = value as Record<string, unknown>;
  const allowedFields = new Set([
    "eventId",
    "eventType",
    "reference",
    "amount",
    "currency",
    "externalReference",
    "failureReason",
  ]);
  if (Object.keys(payload).some((key) => !allowedFields.has(key))) return null;
  if (typeof payload.eventId !== "string" || !EVENT_ID_PATTERN.test(payload.eventId)) return null;
  if (typeof payload.eventType !== "string" || !mapEvent(payload.eventType)) return null;
  if (typeof payload.reference !== "string" || !REFERENCE_PATTERN.test(payload.reference)) return null;
  if (typeof payload.amount !== "string" || !AMOUNT_PATTERN.test(payload.amount)) return null;
  if (Number(payload.amount) <= 0) return null;
  if (payload.currency !== "USD") return null;
  if (payload.externalReference !== undefined && (
    typeof payload.externalReference !== "string" ||
    payload.externalReference.trim().length < 1 ||
    payload.externalReference.length > 128
  )) return null;
  if (payload.failureReason !== undefined && (
    typeof payload.failureReason !== "string" || payload.failureReason.length > 500
  )) return null;

  const action = mapEvent(payload.eventType);
  if (!action) return null;
  if (action.action === "deposit_credit" && !payload.externalReference) return null;
  if (["withdrawal.failed", "withdrawal.cancelled", "deposit.failed", "deposit.cancelled"].includes(payload.eventType) && !payload.failureReason) return null;

  return payload as WebhookPayload;
}

serve(async (request) => {
  const requestId = crypto.randomUUID();
  if (request.method !== "POST") {
    return jsonResponse(405, requestId, { error: { code: "METHOD_NOT_ALLOWED", message: "Use POST." } });
  }

  const secret = Deno.env.get("KITEPAY_INBOUND_WEBHOOK_SECRET");
  if (!secret) {
    return jsonResponse(503, requestId, { error: { code: "WEBHOOK_NOT_CONFIGURED", message: "Webhook authentication is not configured." } });
  }

  const timestamp = request.headers.get("x-wealthora-timestamp") ?? "";
  const nonce = request.headers.get("x-wealthora-nonce") ?? "";
  const suppliedSignature = request.headers.get("x-wealthora-signature") ?? "";
  if (!/^\d{10}$/.test(timestamp) || !NONCE_PATTERN.test(nonce) || !/^[a-f0-9]{64}$/.test(suppliedSignature)) {
    return jsonResponse(401, requestId, { error: { code: "INVALID_SIGNATURE_HEADERS", message: "Signature headers are missing or invalid." } });
  }

  const timestampSeconds = Number(timestamp);
  if (!Number.isSafeInteger(timestampSeconds) || Math.abs(Math.floor(Date.now() / 1000) - timestampSeconds) > MAX_CLOCK_SKEW_SECONDS) {
    return jsonResponse(401, requestId, { error: { code: "TIMESTAMP_EXPIRED", message: "Request timestamp is outside the accepted window." } });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse(413, requestId, { error: { code: "BODY_TOO_LARGE", message: "Request body exceeds 32 KiB." } });
  }
  const bodyBytes = new Uint8Array(await request.arrayBuffer());
  if (bodyBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse(413, requestId, { error: { code: "BODY_TOO_LARGE", message: "Request body exceeds 32 KiB." } });
  }

  const requestUrl = new URL(request.url);
  const canonical = canonicalRequestBytes(
    request.method,
    `${requestUrl.pathname}${requestUrl.search}`,
    timestamp,
    nonce,
    bodyBytes,
  );
  const expectedSignature = await hmacSha256Hex(secret, canonical);
  if (!constantTimeHexEquals(suppliedSignature, expectedSignature)) {
    return jsonResponse(401, requestId, { error: { code: "INVALID_SIGNATURE", message: "Request signature is invalid." } });
  }

  if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
    return jsonResponse(400, requestId, { error: { code: "INVALID_CONTENT_TYPE", message: "Content-Type must be application/json." } });
  }

  let rawBody: string;
  try {
    rawBody = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
  } catch {
    return jsonResponse(400, requestId, { error: { code: "INVALID_ENCODING", message: "Request body must be valid UTF-8." } });
  }
  const payload = parsePayload(rawBody);
  if (!payload) {
    return jsonResponse(400, requestId, { error: { code: "INVALID_EVENT", message: "Webhook event fields are invalid or unsupported." } });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(503, requestId, { error: { code: "SERVICE_NOT_CONFIGURED", message: "Webhook processing is temporarily unavailable." } });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: permitted, error: rateLimitError } = await admin.rpc("kitepay_check_rate_limit", {
    p_bucket_key: "kitepay:webhook:inbound",
    p_window_seconds: 60,
    p_max_requests: 120,
  });
  if (rateLimitError) {
    console.error("KitePay webhook rate limit unavailable", { requestId, code: rateLimitError.code });
    return jsonResponse(503, requestId, { error: { code: "RATE_LIMIT_UNAVAILABLE", message: "Webhook processing is temporarily unavailable." } });
  }
  if (permitted !== true) {
    return jsonResponse(429, requestId, { error: { code: "RATE_LIMITED", message: "Retry later with a fresh nonce." } });
  }

  const expiresAt = new Date(Date.now() + NONCE_TTL_SECONDS * 1000).toISOString();
  const { error: nonceError } = await admin.from("kitepay_request_nonces").insert({ nonce, expires_at: expiresAt });
  if (nonceError?.code === "23505") {
    return jsonResponse(409, requestId, { error: { code: "NONCE_REPLAYED", message: "This nonce has already been used." } });
  }
  if (nonceError) {
    console.error("KitePay webhook nonce storage unavailable", { requestId, code: nonceError.code });
    return jsonResponse(503, requestId, { error: { code: "REPLAY_PROTECTION_UNAVAILABLE", message: "Webhook processing is temporarily unavailable." } });
  }

  const action = mapEvent(payload.eventType);
  if (!action) {
    return jsonResponse(400, requestId, { error: { code: "INVALID_EVENT", message: "Webhook event type is unsupported." } });
  }
  const { data, error } = await admin.rpc("kitepay_apply_transfer_event", {
    p_reference: payload.reference,
    p_action: action.action,
    p_amount: payload.amount,
    p_currency: payload.currency,
    p_provider_event_id: payload.eventId,
    p_external_reference: payload.externalReference ?? null,
    p_target_status: action.targetStatus,
    p_failure_reason: payload.failureReason ?? null,
  });

  if (error) {
    console.error("KitePay webhook event rejected", { requestId, code: error.code });
    if (error.code === "P0002") {
      return jsonResponse(404, requestId, { error: { code: "TRANSFER_NOT_FOUND", message: "Transfer reference was not found." } });
    }
    if (error.code === "23505") {
      return jsonResponse(409, requestId, { error: { code: "EVENT_ID_CONFLICT", message: "Provider event ID conflicts with an earlier event." } });
    }
    if (error.code === "23514" || error.code === "22023") {
      return jsonResponse(422, requestId, { error: { code: "TRANSFER_STATE_REJECTED", message: "Event does not match the transfer amount, currency, direction, or current state." } });
    }
    return jsonResponse(503, requestId, { error: { code: "EVENT_PROCESSING_UNAVAILABLE", message: "Retry with a fresh nonce and the same event ID." } });
  }

  return jsonResponse(200, requestId, { success: true, data });
});