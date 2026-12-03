import {
  canonicalRequestBytes,
  constantTimeHexEquals,
  hmacSha256Hex,
} from "../_shared/kitepay-signature.ts";

function assertEquals(actual: unknown, expected: unknown): void {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
}

Deno.test("HMAC-SHA256 matches the standard test vector", async () => {
  const message = new TextEncoder().encode("The quick brown fox jumps over the lazy dog");
  const signature = await hmacSha256Hex("key", message);
  assertEquals(signature, "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8");
});

Deno.test("canonical bytes preserve the exact body bytes", () => {
  const body = new TextEncoder().encode('{"amount":"12.30"}\n');
  const canonical = canonicalRequestBytes("post", "/functions/v1/kitepay-webhook?x=1", "1764651600", "01234567-89ab-4cde-8fab-0123456789ab", body);
  const expected = "POST\n/functions/v1/kitepay-webhook?x=1\n1764651600\n01234567-89ab-4cde-8fab-0123456789ab\n{\"amount\":\"12.30\"}\n";
  assertEquals(new TextDecoder().decode(canonical), expected);
});

Deno.test("signature comparison rejects altered and malformed signatures", () => {
  const valid = "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8";
  assertEquals(constantTimeHexEquals(valid, valid), true);
  assertEquals(constantTimeHexEquals(valid, `${valid.slice(0, -1)}9`), false);
  assertEquals(constantTimeHexEquals("not-a-signature", valid), false);
});