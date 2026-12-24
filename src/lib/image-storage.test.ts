import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockFetch = vi.fn();

const sentRequest = () => mockFetch.mock.calls[0][0] as Request;

/** A fresh copy each time: the module keeps its client once made. */
const load = () => import("./image-storage");

beforeEach(() => {
  vi.resetModules();
  mockFetch.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", mockFetch);
  vi.stubEnv("R2_ACCOUNT_ID", "acct");
  vi.stubEnv("R2_BUCKET", "photos");
  vi.stubEnv("R2_ACCESS_KEY_ID", "key-id");
  vi.stubEnv("R2_SECRET_ACCESS_KEY", "key-secret");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("putImage", () => {
  it("sends a signed upload with its type and a one-day cache", async () => {
    await (await load()).putImage("avatars/a.webp", Buffer.from("abc"), "image/webp");

    const request = sentRequest();
    expect(request.method).toBe("PUT");
    expect(request.url).toBe("https://acct.r2.cloudflarestorage.com/photos/avatars/a.webp");
    expect(request.headers.get("content-type")).toBe("image/webp");
    expect(request.headers.get("cache-control")).toBe("public, max-age=86400");
    expect(request.headers.get("authorization")).toContain("AWS4-HMAC-SHA256");
    // R2 answers 411 without it, and Next's own fetch drops the length it would get by itself.
    expect(request.headers.get("content-length")).toBe("3");
    expect(await request.text()).toBe("abc");
  });

  it("throws when R2 refuses", async () => {
    mockFetch.mockResolvedValue(new Response("no", { status: 403 }));
    await expect((await load()).putImage("avatars/a.webp", Buffer.from("abc"), "image/webp")).rejects.toThrow("403");
  });

  it("throws without its settings", async () => {
    vi.stubEnv("R2_BUCKET", "");
    await expect((await load()).putImage("avatars/a.webp", Buffer.from("abc"), "image/webp")).rejects.toThrow(
      "R2 is not configured",
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe("deleteImage", () => {
  it("deletes the file, and doesn't mind one that is already gone", async () => {
    const { deleteImage } = await load();
    await deleteImage("qr/a.jpg");
    expect(sentRequest().method).toBe("DELETE");

    mockFetch.mockResolvedValue(new Response(null, { status: 404 }));
    await expect(deleteImage("qr/a.jpg")).resolves.toBeUndefined();
  });

  it("throws when R2 refuses", async () => {
    mockFetch.mockResolvedValue(new Response("no", { status: 403 }));
    await expect((await load()).deleteImage("qr/a.jpg")).rejects.toThrow("403");
  });
});
