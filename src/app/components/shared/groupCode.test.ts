import { describe, expect, it } from "vitest";
import { cleanCode, codeProblem, toCodeChars } from "./groupCode";

describe("cleanCode", () => {
  it("keeps letters and digits, in capitals", () => {
    expect(cleanCode(" 7xk-2qd ")).toBe("7XK2QD");
  });

  it("stops at six characters", () => {
    expect(cleanCode("7XK2QD99")).toBe("7XK2QD");
  });
});

describe("codeProblem", () => {
  it("asks for all six characters", () => {
    expect(codeProblem("7XK")).toBe("A group code has six characters.");
    expect(codeProblem("7XK2QD")).toBeNull();
  });
});

describe("toCodeChars", () => {
  it("always fills six cells", () => {
    expect(toCodeChars("AB")).toEqual(["A", "B", "", "", "", ""]);
  });
});
