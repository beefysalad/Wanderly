import { afterEach, expect, it, vi } from "vitest";
import { downloadImage } from "./downloadImage";

afterEach(() => vi.unstubAllGlobals());

it("fetches a fresh copy, since the one on the page can't be read, and names it by its type", async () => {
  const link = { href: "", download: "", click: vi.fn() };
  const fetchImage = vi.fn().mockResolvedValue(new Response(new Blob(["x"], { type: "image/jpeg" })));
  vi.stubGlobal("fetch", fetchImage);
  vi.stubGlobal("document", { createElement: () => link });

  await expect(downloadImage("https://img.test/qr/a.jpg", "payment-qr-dinner")).resolves.toBe(true);

  expect(fetchImage).toHaveBeenCalledWith("https://img.test/qr/a.jpg", { cache: "no-store" });
  expect(link.download).toBe("payment-qr-dinner.jpg");
  expect(link.click).toHaveBeenCalledOnce();
});

it("fails for a missing image instead of saving the error page", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("gone", { status: 404 })));
  await expect(downloadImage("https://img.test/qr/a.jpg", "payment-qr-dinner")).resolves.toBe(false);
});
