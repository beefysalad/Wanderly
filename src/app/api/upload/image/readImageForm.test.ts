import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES } from "@/src/lib/utils/imageLimits";
import { readImageForm } from "./readImageForm";

const request = (bytes: number) => {
  const body = new FormData();
  body.append("file", new File([new Uint8Array(bytes)], "a.jpg", { type: "image/jpeg" }));
  // No content-length here, as from a client that leaves it out.
  return new Request("https://app.test/upload", { method: "POST", body });
};

describe("readImageForm", () => {
  it("reads a photo up to the limit", async () => {
    expect((await readImageForm(request(MAX_IMAGE_BYTES))).file.size).toBe(MAX_IMAGE_BYTES);
  });

  it("refuses a bigger one even when the request doesn't say its size", async () => {
    await expect(readImageForm(request(MAX_IMAGE_BYTES + 1))).rejects.toThrow("Photos must be smaller than 4MB");
  });
});
