import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_IMAGE_BYTES, NOT_A_PHOTO } from "./imageLimits";
import { fitWithin, photoErrorMessage, shrinkImage } from "./shrinkImage";

afterEach(() => vi.unstubAllGlobals());

const file = (bytes = 10) => new File([new Uint8Array(bytes)], "beach.png", { type: "image/png" });

/** Stands in for the browser's picture decoding and canvas. */
function fakeBrowser(width: number, height: number) {
  const context = { fillRect: vi.fn(), drawImage: vi.fn(), fillStyle: "" };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
    toBlob: (done: (blob: Blob) => void, type: string) => done(new Blob(["small"], { type })),
  };
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue({ width, height, close: vi.fn() }));
  vi.stubGlobal("document", { createElement: () => canvas });
  return { canvas, context };
}

describe("fitWithin", () => {
  it("scales the long side down and keeps the shape", () => {
    expect(fitWithin(4000, 3000, 2000)).toEqual({ width: 2000, height: 1500 });
    expect(fitWithin(3000, 4000, 2000)).toEqual({ width: 1500, height: 2000 });
  });

  it("never enlarges, and never makes a side vanish", () => {
    expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(1, 9000, 2000)).toEqual({ width: 1, height: 2000 });
  });
});

describe("shrinkImage", () => {
  it("sends a photo that is already small as it is", async () => {
    fakeBrowser(800, 600);
    const original = file();
    await expect(shrinkImage(original)).resolves.toBe(original);
  });

  it.each([
    ["has too many pixels", 4000, 3000, 10, { width: 2000, height: 1500 }],
    ["is too heavy", 800, 600, MAX_IMAGE_BYTES + 1, { width: 800, height: 600 }],
  ])("redraws a photo that %s as a JPEG on white", async (_, width, height, bytes, size) => {
    const { canvas, context } = fakeBrowser(width, height);
    const result = await shrinkImage(file(bytes));

    expect(result.type).toBe("image/jpeg");
    expect(canvas).toMatchObject(size);
    expect(context.fillStyle).toBe("#ffffff");
    expect(context.fillRect.mock.invocationCallOrder[0]).toBeLessThan(context.drawImage.mock.invocationCallOrder[0]);
  });

  it("explains a file the browser can't open", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("decode failed")));
    const error = await shrinkImage(file()).catch((e: unknown) => e);
    expect(photoErrorMessage(error, "Upload failed")).toBe(NOT_A_PHOTO);
  });
});

describe("photoErrorMessage", () => {
  it("uses the fallback for anything unexpected", () => {
    expect(photoErrorMessage(new Error("internal detail"), "Upload failed")).toBe("Upload failed");
  });
});
