import { describe, expect, it } from "vitest";
import { menuPlace } from "./menuPlace";

const screen = { width: 1440, height: 800 };
const menu = { width: 280, height: 200 };

describe("menuPlace", () => {
  it("opens under a button on the right, lined up with its right side", () => {
    expect(menuPlace({ left: 1340, right: 1384, top: 12, bottom: 56 }, menu, screen)).toEqual({ left: 1104, top: 64 });
  });

  it("opens under a button on the left, lined up with its left side", () => {
    expect(menuPlace({ left: 14, right: 222, top: 300, bottom: 346 }, menu, screen)).toEqual({ left: 14, top: 354 });
  });

  it("opens above when there is no room below", () => {
    expect(menuPlace({ left: 14, right: 222, top: 700, bottom: 746 }, menu, screen)).toEqual({ left: 14, top: 492 });
  });

  it("stays on the screen", () => {
    expect(menuPlace({ left: 2, right: 40, top: 10, bottom: 40 }, menu, screen).left).toBe(12);
  });
});
