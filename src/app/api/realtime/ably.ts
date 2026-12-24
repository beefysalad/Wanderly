import { createHmac, randomUUID } from "node:crypto";
import type { AblyTokenRequest } from "@/src/shared/realtime";

const REST_URL = "https://rest.ably.io";

interface AblyKey {
  name: string;
  secret: string;
}

/** The server's Ably key (`name:secret`), or null when it isn't configured. */
export function ablyKey(): AblyKey | null {
  const [name, secret] = (process.env.ABLY_API_KEY ?? "").trim().split(":");
  return name && secret ? { name, secret } : null;
}

export const memberChannel = (userId: string) => `user:${userId}`;
export const guestChannel = (groupId: string) => `guests:${groupId}`;

/** Signs a request the browser trades with Ably for a token that can only listen to `channel`. */
export function signTokenRequest(
  key: AblyKey,
  { channel, clientId, ttl }: { channel: string; clientId: string; ttl: number },
): AblyTokenRequest {
  const request = {
    keyName: key.name,
    ttl,
    capability: JSON.stringify({ [channel]: ["subscribe"] }),
    clientId,
    timestamp: Date.now(),
    nonce: randomUUID(),
  };
  // Field order and the trailing newline are fixed by Ably's signature format.
  const signed = [
    request.keyName,
    request.ttl,
    request.capability,
    request.clientId,
    request.timestamp,
    request.nonce,
    "",
  ].join("\n");
  return { ...request, mac: createHmac("sha256", key.secret).update(signed).digest("base64") };
}

/** Publishes the same message to several channels. `clientType=server` keeps it out of the monthly-user count. */
export function batchPublish(key: AblyKey, channels: string[], data: unknown, signal: AbortSignal) {
  return fetch(`${REST_URL}/messages?clientType=server`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${key.name}:${key.secret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      channels,
      messages: [{ name: "event", data: JSON.stringify(data), encoding: "json" }],
    }),
    signal,
  });
}
