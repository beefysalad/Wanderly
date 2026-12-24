import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { imageBaseUrl, imageKeyFromUrl, imageUrlSchema, isAllowedImageUrl, smallCoverUrl } from "./imageUrl";

const id = "0f8fad5b-d9cb-469f-a165-70867728950e";

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "https://img.test/"));
afterEach(() => vi.unstubAllEnvs());

describe("imageBaseUrl", () => {
  it("drops a trailing slash, and is null when unset", () => {
    expect(imageBaseUrl()).toBe("https://img.test");
    vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "");
    expect(imageBaseUrl()).toBeNull();
  });
});

describe("imageKeyFromUrl", () => {
  it("finds the stored file behind one of our addresses", () => {
    expect(imageKeyFromUrl(`https://img.test/avatars/${id}.webp`)).toBe(`avatars/${id}.webp`);
    expect(imageKeyFromUrl(`https://img.test/covers/${id}.webp`)).toBe(`covers/${id}.webp`);
    expect(imageKeyFromUrl(`https://img.test/qr/${id}.jpg`)).toBe(`qr/${id}.jpg`);
  });

  it.each([
    ["the small copy of a cover, which is never stored", `https://img.test/covers/${id}-small.webp`],
    ["a disguised address", `https://img.test/covers/${id}.webp?x=1`],
    ["another folder", `https://img.test/other/${id}.webp`],
    ["another site", `https://res.cloudinary.com/covers/${id}.webp`],
    ["no image", ""],
  ])("ignores %s", (_, url) => {
    expect(imageKeyFromUrl(url)).toBeNull();
  });

  it("ignores everything when no address is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "");
    expect(imageKeyFromUrl(`/avatars/${id}.webp`)).toBeNull();
  });
});

describe("smallCoverUrl", () => {
  it("points at the small copy", () => {
    expect(smallCoverUrl(`https://img.test/covers/${id}.webp`)).toBe(`https://img.test/covers/${id}-small.webp`);
  });
});

describe("isAllowedImageUrl", () => {
  it("accepts an empty string (no image)", () => {
    expect(isAllowedImageUrl("")).toBe(true);
  });

  it("accepts our own images over https only", () => {
    expect(isAllowedImageUrl(`https://img.test/avatars/${id}.webp`)).toBe(true);
    expect(isAllowedImageUrl(`http://img.test/avatars/${id}.webp`)).toBe(false);
  });

  it("accepts a Cloudinary URL", () => {
    expect(isAllowedImageUrl("https://res.cloudinary.com/demo/image/upload/x.jpg")).toBe(true);
  });

  it("accepts a Google avatar URL", () => {
    expect(isAllowedImageUrl("https://lh3.googleusercontent.com/a/x")).toBe(true);
  });

  it("rejects a URL on an unrelated host", () => {
    expect(isAllowedImageUrl("https://evil.com/image.png")).toBe(false);
  });

  it("rejects a host that merely contains the allowed name", () => {
    expect(isAllowedImageUrl("https://res.cloudinary.com.evil.com/x.jpg")).toBe(false);
  });

  it("rejects a non-URL string", () => {
    expect(isAllowedImageUrl("not a url")).toBe(false);
  });

  it("rejects a URL over the length limit", () => {
    const longPath = "a".repeat(2048);
    expect(isAllowedImageUrl(`https://res.cloudinary.com/${longPath}`)).toBe(false);
  });
});

describe("imageUrlSchema", () => {
  it("parses an allowed URL", () => {
    expect(imageUrlSchema.parse("https://res.cloudinary.com/demo/x.jpg")).toBe(
      "https://res.cloudinary.com/demo/x.jpg",
    );
  });

  it("rejects a disallowed host", () => {
    expect(() => imageUrlSchema.parse("https://evil.com/x.jpg")).toThrow();
  });
});
