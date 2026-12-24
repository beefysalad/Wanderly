import { describe, expect, it, vi } from "vitest";
import { MAX_PICKED_BYTES } from "@/src/lib/utils/imageLimits";

vi.mock("@/src/lib/axios", () => ({ default: {} }));
const { imageFileProblem } = await import("./useImageUpload");

describe("imageFileProblem", () => {
  it("accepts an image up to the size a phone camera makes, since it is shrunk before sending", () => {
    expect(imageFileProblem({ type: "image/png", size: MAX_PICKED_BYTES })).toBeNull();
  });

  it("rejects other files and oversized images", () => {
    expect(imageFileProblem({ type: "application/pdf", size: 10 })).toBe("File must be an image");
    expect(imageFileProblem({ type: "image/png", size: MAX_PICKED_BYTES + 1 })).toBe("Photos must be smaller than 25MB");
  });
});
