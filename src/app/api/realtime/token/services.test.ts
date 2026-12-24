import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OptionalAuthContext } from "@/src/lib/auth/with-auth";

const mockResolveUserId = vi.fn();
vi.mock("../../trips/access", () => ({ resolveUserId: (...a: unknown[]) => mockResolveUserId(...a) }));

const { createRealtimeGrantService } = await import("./services");

const NOW = 1_800_000_000_000;
const HOUR = 60 * 60 * 1000;
const guestId = "7f6c1a52-0a3f-4a6e-9a51-0d5a2f1b7c11";
const member = { uid: "fb-1", isGuest: false, decodedToken: { uid: "fb-1" } } as OptionalAuthContext;
const guest = (secondsLeft: number) =>
  ({ uid: "guest", isGuest: true, guestGroupId: "g1", guestExpiresAt: NOW / 1000 + secondsLeft }) as OptionalAuthContext;

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv("ABLY_API_KEY", "app.key:secret");
  mockResolveUserId.mockResolvedValue("u1");
});

describe("createRealtimeGrantService", () => {
  it("lets a member listen to their own channel only, for an hour", async () => {
    const { channel, userId, tokenRequest } = await createRealtimeGrantService(member, {});

    expect({ channel, userId }).toEqual({ channel: "user:u1", userId: "u1" });
    expect(JSON.parse(tokenRequest.capability)).toEqual({ "user:u1": ["subscribe"] });
    expect(tokenRequest).toMatchObject({ clientId: "user:u1", ttl: HOUR, keyName: "app.key" });
  });

  it("lets a guest listen to the group in their token only", async () => {
    const { channel, userId, tokenRequest } = await createRealtimeGrantService(guest(24 * 3600), { guestId });

    expect({ channel, userId }).toEqual({ channel: "guests:g1", userId: null });
    expect(JSON.parse(tokenRequest.capability)).toEqual({ "guests:g1": ["subscribe"] });
    expect(tokenRequest).toMatchObject({ clientId: `guest:${guestId}`, ttl: HOUR });
    expect(mockResolveUserId).not.toHaveBeenCalled();
  });

  it("ends a guest's pass by the time their guest token does, even if it is traded in at the last moment", async () => {
    const { tokenRequest } = await createRealtimeGrantService(guest(600), { guestId });

    const latestExchange = tokenRequest.timestamp + 2 * 60 * 1000;
    expect(latestExchange + tokenRequest.ttl).toBe(NOW + 600_000);
  });

  it("asks a guest about to expire to renew their guest token first", async () => {
    await expect(createRealtimeGrantService(guest(170), { guestId })).rejects.toMatchObject({ status: 401 });
  });

  it("requires a guest id, since Ably refuses anonymous browsers", async () => {
    await expect(createRealtimeGrantService(guest(3600), {})).rejects.toMatchObject({ status: 400 });
  });

  it("signs the request without including the key's secret", async () => {
    const { tokenRequest } = await createRealtimeGrantService(member, {});
    const { mac, keyName, ttl, capability, clientId, timestamp, nonce } = tokenRequest;

    const text = `${keyName}\n${ttl}\n${capability}\n${clientId}\n${timestamp}\n${nonce}\n`;
    expect(mac).toBe(createHmac("sha256", "secret").update(text).digest("base64"));
    expect(JSON.stringify(tokenRequest)).not.toContain("secret");
  });

  it("answers 503 when Ably isn't configured", async () => {
    vi.stubEnv("ABLY_API_KEY", "");

    await expect(createRealtimeGrantService(member, {})).rejects.toMatchObject({ status: 503 });
  });
});
