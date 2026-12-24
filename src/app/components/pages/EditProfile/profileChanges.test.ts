import { describe, expect, it } from "vitest";
import { profileChanges } from "./profileChanges";

const saved = { name: "Al", bio: "Hi", travelStyle: "Beach" };

describe("profileChanges", () => {
  it("sends nothing when nothing changed, treating empty and unset as the same", () => {
    expect(profileChanges(saved, saved, null)).toEqual({});
    expect(profileChanges({ name: "Al", bio: "", travelStyle: "" }, { name: "Al", bio: null }, null)).toEqual({});
  });

  it("sends only the edited fields and a newly uploaded photo", () => {
    expect(profileChanges({ ...saved, name: "Alice" }, saved, "https://res.cloudinary.com/x.jpg")).toEqual({
      name: "Alice",
      photoURL: "https://res.cloudinary.com/x.jpg",
    });
  });

  it("can clear the bio", () => {
    expect(profileChanges({ ...saved, bio: "" }, saved, null)).toEqual({ bio: "" });
  });
});
