import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockListPhotos = vi.fn();
const mockListQrCodes = vi.fn();
const mockReplacePhoto = vi.fn();
const mockReplaceQrCode = vi.fn();
vi.mock("./repository", () => ({
  listCloudinaryPhotos: () => mockListPhotos(),
  listCloudinaryQrCodes: () => mockListQrCodes(),
  replaceUserPhoto: (...a: unknown[]) => mockReplacePhoto(...a),
  replaceQrCode: (...a: unknown[]) => mockReplaceQrCode(...a),
}));

const mockFindUserImage = vi.fn();
vi.mock("../../profile/repository", () => ({ findUserImage: (...a: unknown[]) => mockFindUserImage(...a) }));

const mockSwapFirebase = vi.fn();
vi.mock("./firebasePhoto", () => ({ swapFirebasePhoto: (...a: unknown[]) => mockSwapFirebase(...a) }));

const mockStore = vi.fn();
vi.mock("@/src/lib/store-image", () => ({ storeImage: (...a: unknown[]) => mockStore(...a) }));

const mockDeleteUnused = vi.fn();
vi.mock("./unused", () => ({ deleteUnusedImages: (...a: unknown[]) => mockDeleteUnused(...a) }));

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { moveImages } = await import("./moveService");

const oldPhoto = "https://res.cloudinary.com/demo/me.jpg";
const oldQr = "https://res.cloudinary.com/demo/qr.png";
const stored = "https://img.test/new";
const photo = { id: "u1", firebaseId: "f1", url: oldPhoto };

const mockFetch = vi.fn();
let order: string[];

beforeEach(() => {
  vi.resetAllMocks();
  order = [];
  vi.stubGlobal("fetch", mockFetch);
  mockFetch.mockImplementation(async (url) => {
    order.push(`fetch ${url}`);
    return new Response(new Blob(["x"], { type: "image/jpeg" }));
  });
  mockListPhotos.mockResolvedValue([photo]);
  mockListQrCodes.mockResolvedValue([]);
  mockStore.mockResolvedValue(stored);
  mockSwapFirebase.mockImplementation(async () => void order.push("firebase"));
  mockReplacePhoto.mockImplementation(async () => {
    order.push("row");
    return true;
  });
  mockReplaceQrCode.mockResolvedValue(true);
});
afterEach(() => vi.unstubAllGlobals());

describe("moveImages", () => {
  it("only counts what is left unless told to apply", async () => {
    mockListQrCodes.mockResolvedValue([{ id: "e1", url: oldQr }]);

    await expect(moveImages({ apply: false })).resolves.toEqual({ found: 2, moved: 0, failed: 0 });
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockStore).not.toHaveBeenCalled();
    expect(mockSwapFirebase).not.toHaveBeenCalled();
    expect(mockReplacePhoto).not.toHaveBeenCalled();
  });

  it("opens the copy, then updates Firebase, then the row: a sign-in would undo it the other way round", async () => {
    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 1, moved: 1, failed: 0 });

    expect(order).toEqual([`fetch ${oldPhoto}`, `fetch ${stored}`, "firebase", "row"]);
    expect(mockStore).toHaveBeenCalledWith(expect.any(File), "avatar");
    expect(mockSwapFirebase).toHaveBeenCalledExactlyOnceWith("f1", oldPhoto, stored);
    expect(mockReplacePhoto).toHaveBeenCalledWith("u1", oldPhoto, stored);
    expect(mockDeleteUnused).not.toHaveBeenCalled();
  });

  it("moves QR codes, which Firebase knows nothing about", async () => {
    mockListPhotos.mockResolvedValue([]);
    mockListQrCodes.mockResolvedValue([{ id: "e1", url: oldQr }]);

    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 1, moved: 1, failed: 0 });
    expect(mockStore).toHaveBeenCalledWith(expect.any(File), "qr");
    expect(mockReplaceQrCode).toHaveBeenCalledWith("e1", oldQr, stored);
    expect(mockSwapFirebase).not.toHaveBeenCalled();
  });

  it("keeps a photo someone changed meanwhile, and drops the copy", async () => {
    mockReplacePhoto.mockResolvedValue(false);
    mockFindUserImage.mockResolvedValue("https://img.test/their-new-one");

    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 1, moved: 0, failed: 0 });
    expect(mockSwapFirebase).toHaveBeenLastCalledWith("f1", stored, "https://img.test/their-new-one");
    expect(mockDeleteUnused).toHaveBeenCalledWith([stored]);
  });

  it("puts Firebase back when the row can't be saved", async () => {
    mockReplacePhoto.mockRejectedValue(new Error("db down"));

    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 1, moved: 0, failed: 1 });
    expect(mockSwapFirebase).toHaveBeenLastCalledWith("f1", stored, oldPhoto);
    expect(mockDeleteUnused).toHaveBeenCalledWith([stored]);
  });

  it("counts a failed download and carries on with the rest", async () => {
    mockListPhotos.mockResolvedValue([photo, { ...photo, id: "u2", firebaseId: "f2" }]);
    mockFetch.mockResolvedValueOnce(new Response("gone", { status: 404 }));

    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 2, moved: 1, failed: 1 });
    expect(mockReplacePhoto).toHaveBeenCalledExactlyOnceWith("u2", oldPhoto, stored);
  });

  it("changes nothing when the copy doesn't open", async () => {
    mockFetch.mockImplementation(async (url) => new Response("x", { status: url === stored ? 404 : 200 }));

    await expect(moveImages({ apply: true })).resolves.toEqual({ found: 1, moved: 0, failed: 1 });
    expect(mockSwapFirebase).not.toHaveBeenCalled();
    expect(mockReplacePhoto).not.toHaveBeenCalled();
    expect(mockDeleteUnused).toHaveBeenCalledWith([stored]);
  });
});
