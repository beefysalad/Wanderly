import { asCaller } from "@/src/lib/auth/testCaller";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError } from "@/src/lib/errors";

const mockFindTripAccessInfo = vi.fn();
vi.mock("./repository", () => ({
  findTripAccessInfo: (...a: unknown[]) => mockFindTripAccessInfo(...a),
}));

const mockFindGroupMembership = vi.fn();
vi.mock("../groups/repository", () => ({
  findGroupMembership: (...a: unknown[]) => mockFindGroupMembership(...a),
}));

const { isPublicDemoTrip, verifyGuestTripAccess, verifyTripAccess } = await import("./access");

const caller = asCaller();

beforeEach(() => vi.clearAllMocks());

describe("verifyTripAccess", () => {
  it("throws NotFoundError when the trip doesn't exist, without checking membership", async () => {
    mockFindTripAccessInfo.mockResolvedValue(null);

    await expect(verifyTripAccess(caller, "trip-1")).rejects.toThrow(NotFoundError);
    expect(mockFindGroupMembership).not.toHaveBeenCalled();
  });

  it("throws ForbiddenError when the user isn't a member of the trip's group", async () => {
    mockFindTripAccessInfo.mockResolvedValue({ id: "trip-1", groupId: "group-1" });
    mockFindGroupMembership.mockResolvedValue(null);

    await expect(verifyTripAccess(caller, "trip-1")).rejects.toThrow(ForbiddenError);
    expect(mockFindGroupMembership).toHaveBeenCalledWith("group-1", "u1");
  });

  it("returns the trip when the caller is a member", async () => {
    mockFindTripAccessInfo.mockResolvedValue({ id: "trip-1", groupId: "group-1" });
    mockFindGroupMembership.mockResolvedValue({ groupId: "group-1", userId: "u1" });

    const result = await verifyTripAccess(caller, "trip-1");

    expect(result).toEqual({ trip: { id: "trip-1", groupId: "group-1" } });
  });
});

describe("verifyGuestTripAccess", () => {
  it("throws NotFoundError when the trip doesn't exist", async () => {
    mockFindTripAccessInfo.mockResolvedValue(null);

    await expect(verifyGuestTripAccess("group-1", "trip-1")).rejects.toThrow(NotFoundError);
  });

  it("throws ForbiddenError when the guest's token is for a different group", async () => {
    mockFindTripAccessInfo.mockResolvedValue({ id: "trip-1", groupId: "group-2", name: "T" });

    await expect(verifyGuestTripAccess("group-1", "trip-1")).rejects.toThrow(ForbiddenError);
  });

  it("returns the trip when the token's group owns it", async () => {
    mockFindTripAccessInfo.mockResolvedValue({ id: "trip-1", groupId: "group-1", name: "T" });

    expect(await verifyGuestTripAccess("group-1", "trip-1")).toEqual({
      trip: { id: "trip-1", groupId: "group-1" },
    });
  });
});

describe("isPublicDemoTrip", () => {
  it("is true only for a trip whose group has the demo code", async () => {
    mockFindTripAccessInfo.mockResolvedValue({ id: "t1", groupId: "g1", group: { code: "SAMPLE" } });
    expect(await isPublicDemoTrip("t1")).toBe(true);

    mockFindTripAccessInfo.mockResolvedValue({ id: "t2", groupId: "g2", group: { code: "ABC123" } });
    expect(await isPublicDemoTrip("t2")).toBe(false);

    mockFindTripAccessInfo.mockResolvedValue(null);
    expect(await isPublicDemoTrip("missing")).toBe(false);
  });
});
