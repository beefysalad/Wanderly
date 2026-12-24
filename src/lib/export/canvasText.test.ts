import { describe, expect, it } from "vitest";
import { wrapText } from "./canvasText";

// Every character is one unit wide.
const measure = (text: string) => text.length;

describe("wrapText", () => {
  it("breaks between words to fit the width", () => {
    expect(wrapText(measure, "one two three", 7)).toEqual(["one two", "three"]);
  });

  it("returns nothing for blank text", () => {
    expect(wrapText(measure, "  ", 10)).toEqual([]);
  });

  it("breaks a word that is too long by itself, such as a link", () => {
    expect(wrapText(measure, "see abcdefghij ok", 4)).toEqual(["see", "abcd", "efgh", "ij", "ok"]);
  });

  it("marks text cut off by the line limit, within the width", () => {
    expect(wrapText(measure, "aaa bbb ccc ddd eee", 7, 2)).toEqual(["aaa bbb", "ccc dd…"]);
  });

  it("leaves text that exactly fills the limit alone", () => {
    expect(wrapText(measure, "aaa bbb ccc ddd", 7, 2)).toEqual(["aaa bbb", "ccc ddd"]);
  });
});
