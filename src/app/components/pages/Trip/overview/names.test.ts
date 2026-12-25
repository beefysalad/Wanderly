import { expect, it } from "vitest";
import { listNames } from "./names";

it("lists names as people would say them, and cuts a long list short", () => {
  expect(listNames([])).toBe("");
  expect(listNames(["Ana"])).toBe("Ana");
  expect(listNames(["Ana", "Ben"])).toBe("Ana and Ben");
  expect(listNames(["Ana", "Ben", "Cy", "Dee"])).toBe("Ana, Ben, Cy, and Dee");
  expect(listNames(["Ana", "Ben", "Cy", "Dee", "Eli"])).toBe("Ana, Ben, Cy, and 2 others");
});
