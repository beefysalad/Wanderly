import { describe, expect, it } from "vitest";
import type { Group, Trip } from "@/src/shared/types";
import { answerGroups, tripMemberEmails, tripPeople } from "./tripPeople";

const TODAY = new Date(2027, 1, 1);
const group = {
  memberEmails: ["ana@x.com", "ben@x.com", "cy@x.com"],
  memberIds: { "ana@x.com": "ana", "ben@x.com": "ben", "cy@x.com": "cy" },
  memberNames: { "ana@x.com": "Ana", "ben@x.com": "Ben", "cy@x.com": "Cy" },
} as unknown as Group;

type Answers = NonNullable<Trip["answers"]>;
const trip = (answers: Answers, startDate = "2027-02-12T00:00:00.000Z") =>
  ({ id: "t1", answers, startDate, endDate: "2027-02-14T00:00:00.000Z" }) as Trip;
const says = (userId: string, answer: Answers[number]["answer"]) => ({ userId, name: userId, answer });
const former = { name: "Dee", answer: "going" as const };

const names = (t: Trip) => tripPeople(t, group, TODAY).map(({ name }) => name);

describe("the people on a trip", () => {
  it("are the ones going, once anyone is", () => {
    const t = trip([says("ana", "going"), says("ben", "maybe")]);
    expect(names(t)).toEqual(["Ana"]);
    expect(tripMemberEmails(t, group)).toEqual(["ana@x.com"]);
  });

  it("are everyone who hasn't said no while nobody is going", () => {
    const t = trip([says("ben", "no")]);
    expect(names(t)).toEqual(["Ana", "Cy"]);
    expect(tripMemberEmails(t, group)).toEqual(["ana@x.com", "cy@x.com"]);
  });

  it("are nobody when everyone said no, and all members when nobody answered", () => {
    const t = trip([says("ana", "no"), says("ben", "no"), says("cy", "no")]);
    expect(names(t)).toEqual([]);
    expect(tripMemberEmails(t, group)).toEqual([]);
    expect(names(trip([]))).toHaveLength(3);
    expect(names({ ...trip([]), answers: undefined })).toHaveLength(3);
  });

  it("include a former member once the trip has started, but never offer them for an expense", () => {
    const answers = [says("ana", "going"), former];
    const started = trip(answers, "2027-01-30T00:00:00.000Z");
    expect(names(started)).toEqual(["Ana", "Dee"]);
    expect(tripMemberEmails(started, group)).toEqual(["ana@x.com"]);
    // Its dates were moved ahead again.
    expect(names(trip(answers))).toEqual(["Ana"]);
  });

  it("fall back to the members still here when only a former member said yes", () => {
    const t = trip([former, says("ben", "no")], "2027-01-30T00:00:00.000Z");
    expect(tripMemberEmails(t, group)).toEqual(["ana@x.com", "cy@x.com"]);
  });
});

describe("answerGroups", () => {
  it("sorts the members by what they said, with those who haven't last", () => {
    const { going, maybe, no, waiting } = answerGroups(trip([says("cy", "going"), says("ana", "no")]), group, TODAY);
    expect([going, maybe, no, waiting].map((people) => people.map(({ name }) => name))).toEqual([["Cy"], [], ["Ana"], ["Ben"]]);
  });
});
