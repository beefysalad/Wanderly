import { describe, expect, it } from "vitest";
import { updateProfileSchema } from "./schemas";

describe("updateProfileSchema", () => {
  it("requires at least one field", () => {
    expect(updateProfileSchema.safeParse({}).success).toBe(false);
  });

  it("accepts a Cloudinary or Google-hosted photoURL", () => {
    expect(updateProfileSchema.safeParse({ photoURL: "https://res.cloudinary.com/demo/x.jpg" }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ photoURL: "https://lh3.googleusercontent.com/a/x" }).success).toBe(true);
  });

  it("rejects a photoURL on an unrelated host", () => {
    expect(updateProfileSchema.safeParse({ photoURL: "https://evil.com/x.jpg" }).success).toBe(false);
  });

  it("accepts the onboarding and What's new fields, including clearing nullable ones, and drops unknown ones", () => {
    expect(updateProfileSchema.safeParse({ hasCompletedOnboarding: true }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ bio: null, lastSeenWhatsNew: null }).success).toBe(true);
    expect(updateProfileSchema.parse({ name: " Al ", travelStyle: "beach", nope: 1 })).toEqual({
      name: "Al",
      travelStyle: "beach",
    });
  });

  it("has room for several joined vibes but not unbounded text", () => {
    expect(updateProfileSchema.safeParse({ travelStyle: "Foodie, City, Beach, Adventure, Culture, Nature" }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ travelStyle: "x".repeat(200) }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ travelStyle: "x".repeat(201) }).success).toBe(false);
  });

  it("rejects an empty name and wrongly typed values", () => {
    expect(updateProfileSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ name: null }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ hasCompletedOnboarding: "yes" }).success).toBe(false);
  });
});
