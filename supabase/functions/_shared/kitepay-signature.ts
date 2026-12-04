const encoder = new TextEncoder();

export function canonicalRequestBytes(
  method: string,
  pathAndQuery: string,
  timestamp: string,
  nonce: string,
  rawBody: Uint8Array,
): Uint8Array {
  const prefix = encoder.encode(
    `${method.toUpperCase()}\n${pathAndQuery}\n${timestamp}\n${nonce}\n`,
  );
  const canonical = new Uint8Array(prefix.length + rawBody.length);
  canonical.set(prefix, 0);
  canonical.set(rawBody, prefix.length);
  return canonical;
}

export async function hmacSha256Hex(
  secret: string,
  message: Uint8Array,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const messageCopy = new Uint8Array(new ArrayBuffer(message.byteLength));
  messageCopy.set(message);
  const digest = await crypto.subtle.sign("HMAC", key, messageCopy);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function constantTimeHexEquals(left: string, right: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(left) || !/^[a-f0-9]{64}$/.test(right)) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < 64; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}