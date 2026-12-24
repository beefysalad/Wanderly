import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCountAll = vi.fn();
const mockDbSize = vi.fn();
vi.mock("./repository", () => ({
  countAllEntities: (...a: unknown[]) => mockCountAll(...a),
  getDatabaseSizeBytes: (...a: unknown[]) => mockDbSize(...a),
}));

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { getDbStatsService } = await import("./services");

beforeEach(() => {
  vi.resetAllMocks();
  mockCountAll.mockResolvedValue({ users: 3 });
});

describe("getDbStatsService", () => {
  it("returns counts and the database size", async () => {
    mockDbSize.mockResolvedValue(1234);
    await expect(getDbStatsService()).resolves.toEqual({
      stats: { users: 3 },
      usage: { database: { sizeBytes: 1234 } },
    });
  });

  it("degrades to 0 when the size lookup fails", async () => {
    mockDbSize.mockRejectedValue(new Error("no perms"));
    expect((await getDbStatsService()).usage).toEqual({ database: { sizeBytes: 0 } });
  });
});
