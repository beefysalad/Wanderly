import { expect, it } from "vitest";
import type { Trip } from "@/src/shared/types";
import { withAnswer } from "./useTripAnswer";

const ana = { userId: "ana", name: "Ana", answer: "maybe" as const };
const trip = { id: "t1", answers: [ana, { userId: "ben", name: "Ben", answer: "no" }] } as Trip;

it("replaces only that person's answer, and takes it out when there was none", () => {
  const going = withAnswer(trip, "ana", { ...ana, answer: "going" });
  expect(going.answers).toEqual([trip.answers![1], { ...ana, answer: "going" }]);
  expect(withAnswer(going, "ana", undefined).answers).toEqual([trip.answers![1]]);
  expect(withAnswer({ ...trip, answers: undefined }, "ana", ana).answers).toEqual([ana]);
});
