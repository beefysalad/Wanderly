import { describe, expect, it } from "vitest";
import { FAQ_ITEMS } from "./faqData";
import { findQuestions } from "./findQuestions";

describe("findQuestions", () => {
  it("returns everything with no filter", () => {
    expect(findQuestions(FAQ_ITEMS, { category: "All", search: "  " })).toEqual(FAQ_ITEMS);
  });

  it("keeps to the chosen category", () => {
    const found = findQuestions(FAQ_ITEMS, { category: "The basics", search: "" });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((item) => item.category === "The basics")).toBe(true);
  });

  it("searches questions and answers without caring about case", () => {
    const found = findQuestions(FAQ_ITEMS, { category: "All", search: "GCASH" });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((item) => /gcash/i.test(item.question + item.answer))).toBe(true);
    expect(findQuestions(FAQ_ITEMS, { category: "All", search: "zzzz" })).toEqual([]);
  });
});
