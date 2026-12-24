import { describe, expect, it, vi } from "vitest";
import { MAX_IMAGE_BYTES } from "@/src/app/api/upload/image/schemas";

vi.mock("@/src/lib/axios", () => ({ default: {} }));
const { imageFileProblem } = await import("./useImageUpload");

describe("imageFileProblem", () => {
  it("accepts an image up to the size limit", () => {
    expect(imageFileProblem({ type: "image/png", size: MAX_IMAGE_BYTES })).toBeNull();
  });

  it("rejects other files and oversized images", () => {
    expect(imageFileProblem({ type: "application/pdf", size: 10 })).toBe("File must be an image");
    expect(imageFileProblem({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toBe("File size must be less than 5MB");
  });
});
