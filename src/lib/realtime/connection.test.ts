import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RealtimeGrant } from "@/src/shared/realtime";
import { openRealtimeConnection, type RealtimeConnectionOptions } from "./connection";

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const grant = (userId: string) =>
  ({ channel: `user:${userId}`, userId, tokenRequest: { nonce: userId } }) as unknown as RealtimeGrant;

/** Stands in for Ably: records what the app asks of it and lets a test play the server. */
function fakeAbly() {
  let connected = () => {};
  let authCallback: (params: object, callback: (error: unknown, token: unknown) => void) => unknown = () => {};
  let state: (change: { resumed: boolean }) => void = () => {};
  let message: (message: { data: unknown }) => void = () => {};
  const close = vi.fn();
  const getChannel = vi.fn(() => ({
    on: (_events: string[], listener: typeof state) => void (state = listener),
    subscribe: async (listener: typeof message) => void (message = listener),
  }));
  const createClient = vi.fn((options: { authCallback: typeof authCallback }) => {
    authCallback = options.authCallback;
    return {
      close,
      connection: { once: (_event: string, listener: () => void) => void (connected = listener) },
      channels: { get: getChannel },
    };
  });
  return {
    createClient,
    getChannel,
    close,
    authorize: async () => {
      const callback = vi.fn();
      await authCallback({}, callback);
      return callback;
    },
    connect: () => connected(),
    attach: (resumed: boolean) => state({ resumed }),
    receive: (data: unknown) => message({ data }),
  };
}

function open(ably: ReturnType<typeof fakeAbly>, over: Partial<RealtimeConnectionOptions> = {}) {
  const options = {
    fetchGrant: vi.fn(async () => grant("u1")),
    loadCreateClient: async () => ably.createClient as never,
    ...over,
  };
  const onEvent = vi.fn();
  const onGap = vi.fn();
  return { onEvent, onGap, connection: openRealtimeConnection({ ...options, onEvent, onGap }) };
}
const settle = () => new Promise((resolve) => setTimeout(resolve));
const refusal = (status: number) =>
  new AxiosError("no", undefined, undefined, undefined, { status } as AxiosResponse);

let ably: ReturnType<typeof fakeAbly>;
beforeEach(() => {
  ably = fakeAbly();
});

describe("openRealtimeConnection", () => {
  it("listens to the channel in the pass, and hands over valid events with the person's id", async () => {
    const { onEvent } = open(ably);
    await settle();
    await ably.authorize();
    ably.connect();
    ably.receive({ type: "notifications:changed" });
    ably.receive({ type: "expense:created", title: "not an id-only event" });

    expect(ably.getChannel).toHaveBeenCalledWith("user:u1");
    expect(onEvent.mock.calls).toEqual([[{ type: "notifications:changed" }, "u1"]]);
  });

  it("reports a gap on the first attach and on lost continuity, but not on a clean resume", async () => {
    const { onGap } = open(ably);
    await settle();
    await ably.authorize();
    ably.connect();

    ably.attach(false);
    ably.attach(true);
    expect(onGap).toHaveBeenCalledTimes(1);
    ably.attach(false);
    expect(onGap).toHaveBeenCalledTimes(2);
  });

  it("closed before Ably loaded (React's double mount): never connects", async () => {
    const { connection } = open(ably);
    connection.close();
    await settle();

    expect(ably.createClient).not.toHaveBeenCalled();
  });

  it("drops a pass that arrives after switching accounts", async () => {
    let arrive: (value: RealtimeGrant) => void = () => {};
    const first = open(ably, { fetchGrant: () => new Promise((resolve) => (arrive = resolve)) });
    await settle();
    const pending = ably.authorize();
    first.connection.close();
    arrive(grant("a"));

    expect(await pending).not.toHaveBeenCalled();
    expect(ably.close).toHaveBeenCalledTimes(1);
  });

  it("passes nothing on after it is closed", async () => {
    const { connection, onEvent, onGap } = open(ably);
    await settle();
    await ably.authorize();
    ably.connect();
    connection.close();
    ably.receive({ type: "notifications:changed" });
    ably.attach(false);

    expect(onEvent).not.toHaveBeenCalled();
    expect(onGap).not.toHaveBeenCalled();
  });

  it.each([401, 403, 503])("stops for good when renewing is refused with %i", async (status) => {
    const fetchGrant = vi.fn(async () => grant("u1"));
    open(ably, { fetchGrant });
    await settle();
    await ably.authorize();
    fetchGrant.mockRejectedValueOnce(refusal(status));
    await ably.authorize();

    expect(ably.close).toHaveBeenCalledTimes(1);
  });

  it("lets Ably retry after a network error", async () => {
    open(ably, { fetchGrant: vi.fn().mockRejectedValue(new AxiosError("Network Error")) });
    await settle();
    const callback = await ably.authorize();

    expect(callback).toHaveBeenCalledWith(expect.any(String), null);
    expect(ably.close).not.toHaveBeenCalled();
  });
});
