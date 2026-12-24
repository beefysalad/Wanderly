import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockDelete = vi.fn();
vi.mock("@/src/lib/image-storage", () => ({ deleteImage: (...a: unknown[]) => mockDelete(...a) }));

const mockInUse = vi.fn();
vi.mock("./repository", () => ({ isImageInUse: (...a: unknown[]) => mockInUse(...a) }));

const mockLogError = vi.fn();
vi.mock("@/src/lib/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: (...a: unknown[]) => mockLogError(...a) },
}));

const { deleteUnusedImages } = await import("./unused");

const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
const other = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
const avatar = `https://img.test/avatars/${id}.webp`;
const cover = `https://img.test/covers/${id}.webp`;

beforeEach(() => {
  vi.resetAllMocks();
  mockDelete.mockResolvedValue(undefined);
  mockInUse.mockResolvedValue(false);
  vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "https://img.test");
});
afterEach(() => vi.unstubAllEnvs());

describe("deleteUnusedImages", () => {
  it("deletes an image nobody uses, once", async () => {
    await deleteUnusedImages([avatar, avatar, null, undefined, ""]);
    expect(mockDelete).toHaveBeenCalledExactlyOnceWith(`avatars/${id}.webp`);
  });

  it("keeps an image someone still uses, so saving another person's address can't delete their file", async () => {
    mockInUse.mockImplementation(async (url) => url === avatar);
    await deleteUnusedImages([avatar]);
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes both sizes of a cover", async () => {
    await deleteUnusedImages([cover]);
    expect(mockDelete.mock.calls.flat().sort()).toEqual([`covers/${id}-small.webp`, `covers/${id}.webp`]);
  });

  it("leaves images we don't store alone, and a cover's small copy", async () => {
    await deleteUnusedImages([
      "https://lh3.googleusercontent.com/a/x",
      "https://res.cloudinary.com/demo/x.jpg",
      `https://img.test/covers/${id}-small.webp`,
    ]);
    expect(mockInUse).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("logs a failure instead of throwing, and carries on with the rest", async () => {
    mockInUse.mockRejectedValueOnce(new Error("db down"));
    await expect(deleteUnusedImages([avatar, `https://img.test/qr/${other}.jpg`])).resolves.toBeUndefined();

    expect(mockLogError).toHaveBeenCalledOnce();
    expect(mockDelete).toHaveBeenCalledExactlyOnceWith(`qr/${other}.jpg`);
  });
});
