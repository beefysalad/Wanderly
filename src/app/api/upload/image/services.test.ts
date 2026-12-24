import { beforeEach, describe, expect, it, vi } from "vitest";

const mockStore = vi.fn();
vi.mock("@/src/lib/store-image", () => ({ storeImage: (...a: unknown[]) => mockStore(...a) }));
vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { uploadImageService } = await import("./services");

const file = new File([new Uint8Array(10)], "a.png", { type: "image/png" });

beforeEach(() => mockStore.mockReset().mockResolvedValue("https://img.test/x"));

describe("uploadImageService", () => {
  it.each([
    ["users/avatars", "avatar"],
    ["expenses/qr-codes", "qr"],
  ] as const)("stores a file for %s and returns only its address", async (folder, kind) => {
    await expect(uploadImageService(file, folder, "u1")).resolves.toEqual({ url: "https://img.test/x" });
    expect(mockStore).toHaveBeenCalledWith(file, kind);
  });
});
