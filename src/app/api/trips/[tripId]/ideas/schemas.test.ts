import { describe, expect, it } from "vitest";
import { createIdeaSchema, planIdeaSchema, voteSchema } from "./schemas";

describe("idea bodies", () => {
  it("trims a title and keeps it between 1 and 80 characters", () => {
    expect(createIdeaSchema.parse({ title: "  Surf lesson " })).toEqual({ title: "Surf lesson" });
    expect(createIdeaSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(createIdeaSchema.safeParse({ title: "x".repeat(80) }).success).toBe(true);
    expect(createIdeaSchema.safeParse({ title: "x".repeat(81) }).success).toBe(false);
  });

  it("needs a real vote and a real date", () => {
    expect(voteSchema.safeParse({ voted: "yes" }).success).toBe(false);
    expect(planIdeaSchema.safeParse({ date: null }).success).toBe(false);
    expect(planIdeaSchema.parse({ date: "2027-02-12" }).date).toEqual(new Date("2027-02-12T00:00:00.000Z"));
  });
});
