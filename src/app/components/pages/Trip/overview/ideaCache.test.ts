import { expect, it } from "vitest";
import type { TripIdea } from "@/src/shared/types";
import { withVote } from "./ideaCache";

const idea = (id: string, votes: number, voted = false): TripIdea => ({ id, title: id, by: "Ana", votes, voted, createdAt: `2027-01-0${id}` });
const ideas = [idea("1", 2), idea("2", 2), idea("3", 0)];
const summary = (list: TripIdea[]) => list.map(({ id, votes, voted }) => [id, votes, voted]);

it("counts your vote and moves the idea to its new place", () => {
  const voted = withVote(ideas, "2", true);
  expect(summary(voted)).toEqual([["2", 3, true], ["1", 2, false], ["3", 0, false]]);
  expect(summary(withVote(voted, "2", false))).toEqual(summary(ideas));
});

it("changes nothing for a vote that already counts, or an idea that is gone", () => {
  const voted = withVote(ideas, "2", true);
  expect(summary(withVote(voted, "2", true))).toEqual(summary(voted));
  expect(summary(withVote(ideas, "9", true))).toEqual(summary(ideas));
});
