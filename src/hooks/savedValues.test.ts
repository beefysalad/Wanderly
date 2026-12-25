import { expect, it } from "vitest";
import { savedValues, sharedSavedValues } from "./savedValues";

it("goes back to the last saved value once every overlapping change has failed", () => {
  const answers = savedValues<string | undefined>();
  answers.begin("ana", undefined);
  // The second change starts while the first one's guess is on screen.
  answers.begin("ana", "going");
  expect(answers.fail("ana")).toBeNull();
  expect(answers.fail("ana")).toEqual({ value: undefined });
});

it("goes back to a change that was saved in between", () => {
  const votes = savedValues<boolean>();
  votes.begin("i1", false);
  votes.begin("i1", true);
  votes.save("i1", true);
  expect(votes.fail("i1")).toEqual({ value: true });
});

it("starts afresh after settling, and keeps each key apart", () => {
  const votes = savedValues<boolean>();
  votes.begin("i1", false);
  votes.begin("i2", true);
  votes.save("i1", true);
  votes.begin("i1", true);
  expect(votes.fail("i1")).toEqual({ value: true });
  expect(votes.fail("i2")).toEqual({ value: true });
});

it("remembers across mounts of the same app, but not between apps or kinds", () => {
  const app = {};
  const before = sharedSavedValues<string | undefined>(app, "answer");
  before.begin("ana", undefined);
  const after = sharedSavedValues<string | undefined>(app, "answer");
  after.begin("ana", "going");
  expect(before.fail("ana")).toBeNull();
  expect(after.fail("ana")).toEqual({ value: undefined });
  expect(sharedSavedValues(app, "vote")).not.toBe(after);
  expect(sharedSavedValues({}, "answer")).not.toBe(after);
});
