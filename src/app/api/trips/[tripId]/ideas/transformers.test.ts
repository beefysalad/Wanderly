import { expect, it } from "vitest";
import { transformIdeas } from "./transformers";

const row = (id: string, minute: number, voters: (string | null)[], extra = {}) => ({
  id,
  tripId: "t1",
  title: id,
  createdById: "u-ana",
  tempName: null,
  activityId: null,
  createdAt: new Date(Date.UTC(2027, 0, 1, 0, minute)),
  creator: { name: "", email: "ana@x.com" },
  activity: null,
  votes: voters.map((userId) => ({ userId })),
  ...extra,
});

it("puts the most wanted first, then the oldest", () => {
  const ideas = transformIdeas([row("new", 3, ["a"]), row("top", 2, ["a", "b"]), row("old", 1, ["a"])], null);
  expect(ideas.map(({ id }) => id)).toEqual(["top", "old", "new"]);
});

it("gives a guest names and counts, but no email, and no vote of their own", () => {
  const left = { createdById: null, creator: null, tempName: "Dee", votes: [{ userId: null }] };
  const planned = { activity: { id: "a1", date: new Date("2027-02-12T00:00:00.000Z") } };
  const ideas = transformIdeas([row("surf", 1, ["u-ana", null], planned), row("gone", 2, [], left)], null);

  expect(JSON.stringify(ideas)).not.toContain("@");
  expect(ideas).toEqual([
    {
      id: "surf",
      title: "surf",
      by: "ana",
      createdById: "u-ana",
      votes: 2,
      voted: false,
      activity: { id: "a1", date: "2027-02-12T00:00:00.000Z" },
      createdAt: "2027-01-01T00:01:00.000Z",
    },
    expect.objectContaining({ id: "gone", by: "Dee", votes: 1, voted: false }),
  ]);
  expect(transformIdeas([row("surf", 1, ["u-ana"])], "u-ana")[0].voted).toBe(true);
});
