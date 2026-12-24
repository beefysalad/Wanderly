import { describe, expect, it } from "vitest";
import type { Group, Trip } from "@/src/shared/types";
import { VIBE_ART } from "./Kit/art/vibes";
import { tripPicture, tripScheme } from "./tripScheme";

const schemes = Object.keys(VIBE_ART);
const ids = Array.from({ length: 200 }, (_, index) => `cm4trip${index * 7919}`);

describe("tripScheme", () => {
  it("is always the same for a trip", () => {
    expect(ids.map((id) => tripScheme(id, "cyan"))).toEqual(ids.map((id) => tripScheme(id, "cyan")));
  });

  it.each([...schemes, undefined, "unknown"])("never repeats a group's own landscape (%s)", (groupScheme) => {
    const own = groupScheme && schemes.includes(groupScheme) ? groupScheme : "orange";
    const picked = new Set(ids.map((id) => tripScheme(id, groupScheme)));
    expect(picked).not.toContain(own);
    // Every other landscape gets used.
    expect(picked.size).toBe(schemes.length - 1);
  });
});

it("shows the trip's own photo, never the group's", () => {
  const group = { colorScheme: "cyan", coverImage: "https://img.test/group" } as Group;
  const trip = { id: "t1" } as Trip;
  expect(tripPicture(trip, group)).toEqual({ colorScheme: tripScheme("t1", "cyan"), coverImage: undefined });
  expect(tripPicture({ ...trip, coverImage: "https://img.test/trip" }, group).coverImage).toBe("https://img.test/trip");
});
