import { describe, expect, it } from "vitest";
import { updateGroupSchema } from "./schemas";

describe("updateGroupSchema", () => {
  it("never takes a cover address: photos only go through the cover route, which checks them", () => {
    expect(updateGroupSchema.parse({ name: "Barkada", coverImage: "https://evil.com/x.jpg" })).toEqual({ name: "Barkada" });
  });
});
