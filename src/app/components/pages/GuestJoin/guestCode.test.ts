import { describe, expect, it } from "vitest";
import { cleanCode, toCodeChars } from "./guestCode";

describe("guest codes", () => {
  it("cleans up pasted text", () => {
    expect(cleanCode(" abc-234\n")).toBe("ABC234");
  });

  it("always fills six boxes", () => {
    expect(toCodeChars("AB")).toEqual(["A", "B", "", "", "", ""]);
    expect(toCodeChars("ABCDEFGH")).toEqual(["A", "B", "C", "D", "E", "F"]);
  });
});
