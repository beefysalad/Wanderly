import { beforeEach, expect, it, vi } from "vitest";

const none = async () => null;
const mockFindTrip = vi.fn();
const mockTrips = vi.fn();
vi.mock("@/src/lib/prisma", () => ({
  default: {
    user: { findFirst: none },
    expense: { findFirst: none, findMany: async () => [{ qrImage: "https://img.test/qr" }] },
    group: { findFirst: none, findMany: async () => [{ coverImage: "https://img.test/group" }] },
    trip: { findFirst: (...a: unknown[]) => mockFindTrip(...a), findMany: (...a: unknown[]) => mockTrips(...a) },
  },
}));

const { isImageInUse } = await import("./repository");
const { listGroupImages } = await import("../../groups/repository");
const { listTripImages } = await import("../../groups/[groupId]/trips/repository");

beforeEach(() => {
  mockFindTrip.mockResolvedValue(null);
  mockTrips.mockResolvedValue([{ coverImage: "https://img.test/trip" }]);
});

it("keeps a photo that a trip still shows", async () => {
  await expect(isImageInUse("https://img.test/trip")).resolves.toBe(false);
  mockFindTrip.mockResolvedValue({ id: "t1" });
  await expect(isImageInUse("https://img.test/trip")).resolves.toBe(true);
  expect(mockFindTrip).toHaveBeenLastCalledWith({ where: { coverImage: "https://img.test/trip" }, select: { id: true } });
});

it("lists trip covers among the images deleted with a trip or a group", async () => {
  await expect(listTripImages("t1")).resolves.toEqual(["https://img.test/trip", "https://img.test/qr"]);
  await expect(listGroupImages(["g1"])).resolves.toEqual([
    "https://img.test/group",
    "https://img.test/trip",
    "https://img.test/qr",
  ]);
});
