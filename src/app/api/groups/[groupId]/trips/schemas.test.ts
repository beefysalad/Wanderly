import { describe, expect, it } from "vitest";
import { createTripSchema, updateTripSchema } from "./schemas";

const validCreate = {
  tripName: "Summer Trip",
  startDate: "2026-06-01",
  endDate: "2026-06-10",
  location: "Osaka",
  status: "planning",
};

describe("createTripSchema", () => {
  it("accepts the exact payload the create-trip form sends (empty-string location included)", () => {
    const result = createTripSchema.safeParse({ ...validCreate, location: "" });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.startDate).toEqual(new Date("2026-06-01"));
      expect(result.data.tripName).toBe("Summer Trip");
    }
  });

  it("defaults status to planning when omitted", () => {
    const result = createTripSchema.safeParse({
      tripName: validCreate.tripName,
      startDate: validCreate.startDate,
      endDate: validCreate.endDate,
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.status).toBe("planning");
  });

  it("rejects an invalid status instead of silently defaulting", () => {
    expect(createTripSchema.safeParse({ ...validCreate, status: "bogus" }).success).toBe(false);
  });

  it("accepts a trip without dates, and never turns null into 1970-01-01", () => {
    const { tripName } = validCreate;
    const missing = createTripSchema.parse({ tripName });
    const empty = createTripSchema.parse({ tripName, startDate: null, endDate: null });

    expect(missing.startDate ?? null).toBeNull();
    expect(empty).toMatchObject({ startDate: null, endDate: null });
  });

  it("rejects one date without the other", () => {
    expect(createTripSchema.safeParse({ ...validCreate, startDate: null }).success).toBe(false);
    expect(createTripSchema.safeParse({ ...validCreate, endDate: undefined }).success).toBe(false);
  });

  it("rejects an unparseable date", () => {
    expect(createTripSchema.safeParse({ ...validCreate, startDate: "not-a-date" }).success).toBe(
      false,
    );
  });

  it("rejects a start date after the end date", () => {
    const result = createTripSchema.safeParse({
      ...validCreate,
      startDate: "2026-07-01",
      endDate: "2026-06-01",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a blank trip name", () => {
    expect(createTripSchema.safeParse({ ...validCreate, tripName: "   " }).success).toBe(false);
  });

  it("accepts a null location", () => {
    expect(createTripSchema.safeParse({ ...validCreate, location: null }).success).toBe(true);
  });
});

describe("updateTripSchema", () => {
  it("accepts the status-only payload the Trip page sends", () => {
    expect(updateTripSchema.parse({ status: "cancelled" }).status).toBe("cancelled");
  });

  it("stores the old ongoing status, which an open tab may still send, as locked in", () => {
    expect(updateTripSchema.parse({ status: "ongoing" }).status).toBe("finalized");
    expect(createTripSchema.parse({ ...validCreate, status: "ongoing" }).status).toBe("finalized");
  });

  it("rejects an invalid status", () => {
    expect(updateTripSchema.safeParse({ status: "bogus" }).success).toBe(false);
  });

  it("rejects a blank name", () => {
    expect(updateTripSchema.safeParse({ name: "  " }).success).toBe(false);
  });

  it("clears both dates with null, but never only one", () => {
    expect(updateTripSchema.parse({ startDate: null, endDate: null })).toEqual({ startDate: null, endDate: null });
    expect(updateTripSchema.safeParse({ startDate: null }).success).toBe(false);
    expect(updateTripSchema.safeParse({ startDate: null, endDate: "2026-06-01" }).success).toBe(false);
  });

  it("allows null location so a client can clear it", () => {
    const result = updateTripSchema.safeParse({ location: null });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.location).toBeNull();
  });

  it("rejects a start date after the end date when both are sent", () => {
    const result = updateTripSchema.safeParse({ startDate: "2026-07-01", endDate: "2026-06-01" });

    expect(result.success).toBe(false);
  });

  it("accepts a one-day trip (start equals end)", () => {
    expect(updateTripSchema.safeParse({ startDate: "2026-06-01", endDate: "2026-06-01" }).success).toBe(
      true,
    );
  });

  it("accepts a lone start date; the service checks it against the stored end", () => {
    expect(updateTripSchema.safeParse({ startDate: "2026-07-01" }).success).toBe(true);
  });
});
