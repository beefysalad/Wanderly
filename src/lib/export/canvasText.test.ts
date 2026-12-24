import { describe, expect, it } from "vitest";
import { wrapText } from "./canvasText";

// Every character is one unit wide.
const ctx = { measureText: (text: string) => ({ width: text.length }) } as CanvasRenderingContext2D;

describe("wrapText", () => {
  it("breaks between words to fit the width", () => {
    expect(wrapText(ctx, "one two three", 7)).toEqual(["one two", "three"]);
  });

  it("returns one empty line for blank text", () => {
    expect(wrapText(ctx, "  ", 10)).toEqual([""]);
  });

  it("marks text cut off by the line limit", () => {
    const lines = wrapText(ctx, "aaa bbb ccc ddd eee", 7, 2);

    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(/\.\.\.$/);
    expect(lines.every((line) => line.length <= 7)).toBe(true);
  });
});
