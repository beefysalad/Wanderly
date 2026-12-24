import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_IMAGE_BYTES } from "./utils/imageLimits";

const mockPut = vi.fn();
const mockDelete = vi.fn();
vi.mock("./image-storage", () => ({
  putImage: (...a: unknown[]) => mockPut(...a),
  deleteImage: (...a: unknown[]) => mockDelete(...a),
}));

const { storeImage } = await import("./store-image");

const photo = async () => {
  const bytes = await sharp({ create: { width: 900, height: 600, channels: 3, background: "#123" } }).jpeg().toBuffer();
  return new File([new Uint8Array(bytes)], "beach.jpg", { type: "image/jpeg" });
};

beforeEach(() => {
  mockPut.mockReset().mockResolvedValue(undefined);
  mockDelete.mockReset().mockResolvedValue(undefined);
  vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "https://img.test");
});

describe("storeImage", () => {
  it("stores a profile photo under a random name and returns its address", async () => {
    const url = await storeImage(await photo(), "avatar");

    expect(url).toMatch(/^https:\/\/img\.test\/avatars\/[0-9a-f-]{36}\.webp$/);
    expect(mockPut).toHaveBeenCalledExactlyOnceWith(url.replace("https://img.test/", ""), expect.any(Buffer), "image/webp");
  });

  it("stores a QR code as a JPEG", async () => {
    expect(await storeImage(await photo(), "qr")).toMatch(/\/qr\/[0-9a-f-]{36}\.jpg$/);
  });

  it("stores both sizes of a cover under one name", async () => {
    const url = await storeImage(await photo(), "cover");
    const key = url.replace("https://img.test/", "");

    expect(mockPut.mock.calls.map(([name]) => name).sort()).toEqual([key.replace(".webp", "-small.webp"), key].sort());
  });

  it("leaves nothing behind when one size can't be stored", async () => {
    mockPut.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("R2 upload failed"));

    await expect(storeImage(await photo(), "cover")).rejects.toThrow("R2 upload failed");
    expect(mockDelete.mock.calls.map(([name]) => name).sort()).toEqual(mockPut.mock.calls.map(([name]) => name).sort());
  });

  it("takes files over the upload limit, which older images can be", async () => {
    const noise = { width: 1500, height: 1500, channels: 3 as const, noise: { type: "gaussian" as const, mean: 128, sigma: 60 } };
    const bytes = await sharp({ create: { ...noise, background: "#123" } }).png().toBuffer();
    expect(bytes.byteLength).toBeGreaterThan(MAX_IMAGE_BYTES);

    await expect(storeImage(new File([new Uint8Array(bytes)], "old.png"), "avatar")).resolves.toContain("/avatars/");
  });

  it("says so when no image address is set up", async () => {
    vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "");
    await expect(storeImage(await photo(), "avatar")).rejects.toThrow("NEXT_PUBLIC_IMAGE_BASE_URL is not set");
    expect(mockPut).not.toHaveBeenCalled();
  });
});
