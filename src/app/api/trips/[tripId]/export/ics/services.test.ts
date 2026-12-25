import type { DecodedIdToken } from "firebase-admin/auth";
import { expect, it, vi } from "vitest";
import { ValidationError } from "@/src/lib/errors";

vi.mock("../../../access", () => ({ verifyTripAccess: vi.fn() }));
const mockFindTrip = vi.fn();
vi.mock("./repository", () => ({ findTripWithActivities: (...a: unknown[]) => mockFindTrip(...a) }));

const { exportTripIcsService } = await import("./services");

it("won't export a trip that has no dates", async () => {
  mockFindTrip.mockResolvedValue({ id: "t1", name: "Someday", startDate: null, endDate: null, activities: [] });

  await expect(exportTripIcsService({ uid: "f" } as DecodedIdToken, "t1")).rejects.toThrow(
    new ValidationError("Set the trip's dates first"),
  );
});
