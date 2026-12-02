# KitePay Partner API — Wealthora Integration Reference

**Document status:** Draft reference based on the KitePay OpenAPI draft and private developer guide supplied for this project.
**Integration status:** Not connected or production-ready. No deployed KitePay API host or successful live integration test was verified.

This document describes KitePay's partner API as it is represented in the supplied materials. It does **not** define new Wealthora HTTP endpoints. Confirm the API host, transfer direction, settlement contract, and callback contract with KitePay before enabling real transfers.

## Important operational status

The supplied KitePay guide says partner operations are blocked by a global rate-limiting approval gate. The health endpoint reports `partnerOperationsEnabled: false`; authenticated partner operations return `503 RATE_LIMITING_REVIEW_REQUIRED` after authentication checks.

Even if a transfer request is accepted, `POST /transfers` only creates a partner request record. It returns `settlementEnabled: false` and `walletChanged: false`; it does not debit or credit either wallet. Its current status is `awaiting_provider_contract`. The inbound Wealthora webhook endpoint is also disabled and returns `503 WEALTHORA_CONTRACT_REQUIRED`.

Do not treat an HTTP `202` or a KitePay transfer request as a completed deposit, withdrawal, or settlement. Do not enable money movement against this draft.

## Service location and currencies

- **Base URL:** `https://<deployed-kitepay-host>` — the supplied documents do not establish a deployed hostname. Use KitePay's app host, not its Supabase project URL.
- **Currencies in KitePay's partner schema:** `USD`, `KES`, `EUR`, `GBP`.
- **Wealthora compatibility:** the current Wealthora KitePay coordination migration constrains transfer currency to `USD`. Other KitePay currencies must not be sent until the Wealthora data model and accounting treatment are explicitly agreed.
- All routes below are under `/api/public/v1`, except the disabled webhook route.

## Authentication and request signing

`GET /health` is unsigned. Every other partner route requires a KitePay API key and a fresh HMAC signature in these headers:

| Header | Requirement |
|---|---|
| `x-kitepay-key` | `kp_test_<64 lowercase hex>` or `kp_live_<64 lowercase hex>` |
| `x-kitepay-timestamp` | 10-digit Unix timestamp in seconds; within ±300 seconds of server time |
| `x-kitepay-nonce` | UUID, unique per credential; single-use |
| `x-kitepay-signature` | HMAC-SHA256 signature of the canonical request |

The canonical request is the exact UTF-8 request content joined with newline characters:

```text
HTTP_METHOD (uppercase)
PATH_AND_QUERY
TIMESTAMP
NONCE
EXACT_RAW_BODY
```

Sign the exact raw JSON body sent over the wire; do not parse and re-serialize it after signing. The supplied guide says the current implementation uses the full API key string as the HMAC key. It explicitly calls for independent security review before production; treat that scheme as draft behavior, not an approved production design.

Keep the API key and signing code on a trusted server only. Never put partner credentials in browser code, mobile apps, source control, or this documentation. Request bodies are limited to 32 KiB.

## Scopes

| Scope | Route |
|---|---|
| `identity:link` | `POST /customers/link` |
| `wallets:read` | `GET /customers/{externalCustomerId}/wallets` |
| `transactions:read` | `GET /customers/{externalCustomerId}/transactions` |
| `transfers:request` | `POST /transfers` |
| `transfers:read` | `GET /transfers/{reference}` |

## Endpoints

### `GET /api/public/v1/health`

No signature required. The supplied contract describes a response containing `status: "ok"`, `apiVersion: 1`, `partnerOperationsEnabled: false`, and `blockedReason: "RATE_LIMITING_REVIEW_REQUIRED"`.

### `POST /api/public/v1/customers/link`

Requires `identity:link`. Links a Wealthora customer identifier to a KitePay customer using a one-time link code issued to the signed-in KitePay user. The code expires after 10 minutes and is single-use.

```json
{
  "externalCustomerId": "wealthora-customer-123",
  "linkCode": "0123456789abcdef0123456789abcdef"
}
```

`externalCustomerId` must be 1–160 characters and match `^[A-Za-z0-9._:@-]+$`. `linkCode` must be 32 lowercase hexadecimal characters. Unknown JSON fields are rejected. Success is `201`; the documented data includes `externalCustomerId` and `linked: true`.

### `GET /api/public/v1/customers/{externalCustomerId}/wallets`

Requires `wallets:read` and an active customer link. The response includes the external customer ID and a `wallets` array. Each wallet contains `walletId`, `currency`, `availableBalance`, `pendingBalance`, and `status`. The currencies described by the contract are `USD`, `KES`, `EUR`, and `GBP`.

### `GET /api/public/v1/customers/{externalCustomerId}/transactions`

Requires `transactions:read` and an active customer link.

| Query parameter | Meaning | Constraint/default |
|---|---|---|
| `currency` | Filter by currency | Optional: `USD`, `KES`, `EUR`, `GBP` |
| `limit` | Page size | 1–100; default 25 |
| `offset` | Number of records to skip | 0–100000; default 0 |

The response contains `externalCustomerId`, `transactions`, and `pagination` with `limit`, `offset`, and `total`.

### `POST /api/public/v1/transfers`

Requires `transfers:request`. This is a **request-recording operation only**, not a payment or settlement operation.

```json
{
  "externalCustomerId": "wealthora-customer-123",
  "direction": "deposit",
  "amount": 1250.50,
  "currency": "USD",
  "idempotencyKey": "wealthora-transfer-0001"
}
```

| Field | Constraint |
|---|---|
| `externalCustomerId` | 1–160 characters; `^[A-Za-z0-9._:@-]+$` |
| `direction` | `deposit` or `withdrawal`; the parties must confirm which system's perspective this describes |
| `amount` | Greater than 0, at most 100,000,000, with no more than two decimal places |
| `currency` | `USD`, `KES`, `EUR`, or `GBP` in KitePay's draft; Wealthora currently supports only `USD` in its coordination schema |
| `idempotencyKey` | 8–128 characters; `^[A-Za-z0-9._:-]+$` |

An active customer link and wallet in the requested currency are required. The draft returns `202` with a reference, request status, amount, currency, direction, creation time, `settlementEnabled: false`, and `walletChanged: false`. Repeating an identical key and intent returns the existing request; reusing the key for a different intent returns `409 IDEMPOTENCY_CONFLICT`.

### `GET /api/public/v1/transfers/{reference}`

Requires `transfers:read`. Returns the partner-owned request with its reference, direction, amount, currency, status, timestamps, `settlementEnabled: false`, and `walletChanged: false`. It reports request status, not proof of money movement.

### `POST /api/public/wealthora/webhook`

**Disabled. Do not configure Wealthora to call this route.** The supplied guide says it returns `503 WEALTHORA_CONTRACT_REQUIRED` and does not process a request body. This inbound route is distinct from KitePay's outbound webhook delivery infrastructure. No partner-facing webhook registration route was identified in the supplied documents.

## Response and error format

Successful partner responses include a `requestId`, return it in `X-Request-Id`, and use `Cache-Control: no-store`. Error responses use:

```json
{
  "error": { "code": "ERROR_CODE", "message": "Human-readable explanation" },
  "requestId": "request-id"
}
```

| HTTP status | Documented conditions/examples |
|---|---|
| `400` | Invalid request/customer/reference or invalid link code |
| `401` | Invalid authentication |
| `403` | Inactive partner or insufficient scope |
| `404` | Customer not linked or transfer not found |
| `409` | Replay detected, idempotency conflict, or customer already linked |
| `413` | Request body exceeds 32 KiB |
| `422` | Unsupported wallet currency |
| `503` | Partner operations disabled, audit/authentication unavailable, or service/data unavailable |

## Wealthora accounting boundary

Wealthora remains the financial source of truth. Its KitePay tables are for customer-link and transfer coordination metadata only; they must not replace Wealthora wallet balances, deposit/withdrawal request records, or financial activities. All future movement must use server-signed requests and atomic Wealthora database functions so duplicate callbacks or retries cannot create duplicate accounting.

The presence of the coordination schema in Wealthora does not mean the user-facing transfer flow, KitePay connection, or settlement is implemented. No KitePay request should update the displayed balance until a verified provider outcome is reconciled atomically against Wealthora's own records.

## Errors and release blockers to resolve with KitePay

1. Confirm the deployed KitePay base URL and a non-production environment.
2. Obtain approval and an operational rate limiter so partner routes are enabled.
3. Independently review and approve the HMAC key design, key issuance, rotation, and revocation process.
4. Confirm which side `deposit` and `withdrawal` refer to, and the currency conversion/accounting rules.
5. Agree Wealthora's transfer settlement, reservation, failure/release, reversal, and reconciliation behavior.
6. Define and enable a signed inbound webhook contract before using callbacks; the supplied route is disabled.
7. Resolve Wealthora's current USD-only transfer constraint before supporting any other KitePay currency.
8. Run end-to-end tests against KitePay's non-production host, including duplicate idempotency keys, replayed signatures, failure, timeout, and reconciliation cases.

## Verification performed for this document

- Parsed the supplied OpenAPI JSON and reviewed the supplied private developer guide.
- Cross-checked the documented currencies and integration boundary against the existing Wealthora migration.
- Confirmed that no KitePay API client or Edge Function is currently present in Wealthora's source tree.
- **Not performed:** live KitePay calls, credential validation, sandbox transfers, webhook tests, or end-to-end integration tests. A production endpoint and working partner credentials were not supplied, and the uploaded guide says the API is disabled.

The companion OpenAPI draft is [`openapi/kitepay-private-partner-v1-draft.json`](openapi/kitepay-private-partner-v1-draft.json). It is retained as a draft and is not evidence of deployment or enablement.