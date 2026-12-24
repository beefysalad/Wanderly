import { beforeEach, describe, expect, it, vi } from "vitest";

let deferred: (() => Promise<void>)[] = [];
const mockAfter = vi.fn((work: () => Promise<void>) => void deferred.push(work));
vi.mock("next/server", () => ({ after: (work: () => Promise<void>) => mockAfter(work) }));

const mockError = vi.fn();
vi.mock("@/src/lib/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: (...a: unknown[]) => mockError(...a) },
}));

const mockMemberIds = vi.fn();
vi.mock("../groups/repository", () => ({ listGroupMemberIds: (...a: unknown[]) => mockMemberIds(...a) }));

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const { publishGroupDeleted, publishToGroup, publishToUsers } = await import("./publish");

/** Runs what was put off until after the response. */
async function flush() {
  for (const work of deferred) await work();
  deferred = [];
}
const sent = () =>
  mockFetch.mock.calls.map(([, init]) => {
    const { channels, messages } = JSON.parse(init.body);
    return { channels, event: JSON.parse(messages[0].data) };
  });

const expense = { type: "expense:created", groupId: "g1", tripId: "t1", itemId: "e1", actorId: "u1" } as const;

beforeEach(() => {
  vi.clearAllMocks();
  deferred = [];
  vi.stubEnv("ABLY_API_KEY", "app.key:secret");
  mockMemberIds.mockResolvedValue(["u1", "u2"]);
  mockFetch.mockResolvedValue(new Response("[]", { status: 201 }));
});

describe("who gets an event", () => {
  it("sends group, trip, activity and expense changes to each member and the group's guests", async () => {
    const events = [
      { type: "group:updated", groupId: "g1" },
      { type: "trip:deleted", groupId: "g1", tripId: "t1" },
      { type: "activity:updated", groupId: "g1", tripId: "t1", itemId: "a1" },
      expense,
    ] as const;
    for (const event of events) publishToGroup(event);
    await flush();

    expect(sent()).toEqual(events.map((event) => ({ channels: ["user:u1", "user:u2", "guests:g1"], event })));
  });

  it("never tells guests about budgets", async () => {
    publishToGroup({ type: "budget:changed", groupId: "g1", tripId: "t1", itemId: "b1" });
    await flush();

    expect(sent()[0].channels).toEqual(["user:u1", "user:u2"]);
  });

  it("uses the members at the time of sending, so someone who has just left isn't told", async () => {
    publishToGroup(expense);
    mockMemberIds.mockResolvedValue(["u1"]);
    await flush();

    expect(sent()[0].channels).toEqual(["user:u1", "guests:g1"]);
  });

  it("uses the members read before the delete for a deleted group", async () => {
    publishGroupDeleted("g1", ["u1", "u2"], "u1");
    await flush();

    expect(mockMemberIds).not.toHaveBeenCalled();
    expect(sent()).toEqual([
      {
        channels: ["user:u1", "user:u2", "guests:g1"],
        event: { type: "group:deleted", groupId: "g1", actorId: "u1" },
      },
    ]);
  });

  it("signals only the given people, and does nothing for nobody", async () => {
    publishToUsers(["u2"], { type: "notifications:changed" });
    publishToUsers([], { type: "notifications:changed" });
    await flush();

    expect(sent()).toEqual([{ channels: ["user:u2"], event: { type: "notifications:changed" } }]);
  });

  it("splits a very large group into Ably's 100-channel batches", async () => {
    mockMemberIds.mockResolvedValue(Array.from({ length: 150 }, (_, i) => `u${i}`));

    publishToGroup(expense);
    await flush();

    expect(sent().map(({ channels }) => channels.length)).toEqual([100, 51]);
  });
});

describe("what leaves the server", () => {
  it("refuses to send anything but ids", async () => {
    publishToGroup({ ...expense, title: "Dinner, BDO 001234567890", paidBy: "alice@x.com" } as never);
    await flush();

    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockError).toHaveBeenCalledTimes(1);
  });

  it("marks the call as the server's, so it doesn't count as a monthly user", async () => {
    publishToGroup(expense);
    await flush();

    expect(mockFetch.mock.calls[0][0]).toBe("https://rest.ably.io/messages?clientType=server");
  });
});

describe("when Ably fails", () => {
  it("waits for the response to be sent before doing anything", () => {
    publishToGroup(expense);

    expect(mockMemberIds).not.toHaveBeenCalled();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("logs which channels failed when only some did", async () => {
    mockFetch.mockResolvedValue(
      Response.json(
        {
          error: { code: 40020 },
          batchResponse: [
            { channel: "user:u1", messageId: "m" },
            { channel: "user:u2", error: { code: 40160 } },
          ],
        },
        { status: 400 },
      ),
    );
    publishToGroup(expense);
    await flush();

    expect(mockError).toHaveBeenCalledWith(
      "Live update failed",
      expect.objectContaining({ code: 40020, failed: [{ channel: "user:u2", code: 40160 }] }),
    );
  });

  it("never throws: Ably unreachable, members unreadable, or nothing to run after", async () => {
    mockFetch.mockRejectedValueOnce(new Error("timed out"));
    publishToGroup(expense);
    await expect(flush()).resolves.toBeUndefined();

    mockMemberIds.mockRejectedValueOnce(new Error("db down"));
    publishToGroup(expense);
    await expect(flush()).resolves.toBeUndefined();

    mockAfter.mockImplementationOnce(() => {
      throw new Error("outside a request");
    });
    expect(() => publishToGroup(expense)).not.toThrow();
    expect(mockError).toHaveBeenCalledTimes(3);
  });

  it("sends nothing when the key isn't configured", async () => {
    vi.stubEnv("ABLY_API_KEY", "");
    publishToGroup(expense);
    await flush();

    expect(mockFetch).not.toHaveBeenCalled();
  });
});
