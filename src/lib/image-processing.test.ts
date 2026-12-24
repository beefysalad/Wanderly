import sharp, { type Color } from "sharp";
import { describe, expect, it } from "vitest";
import { ValidationError } from "@/src/lib/errors";
import { processImage } from "./image-processing";

const NOT_A_PHOTO = "That file isn't a photo we can use. Try a JPG, PNG or WebP.";

const picture = (width: number, height: number, background: Color = "#c2410c") =>
  sharp({ create: { width, height, channels: 4, background } });

const sizeOf = async (body: Buffer) => {
  const { width, height, format } = await sharp(body).metadata();
  return { width, height, format };
};

describe("processImage", () => {
  it("crops a profile photo to a small square", async () => {
    const [avatar, ...rest] = await processImage(await picture(1000, 600).jpeg().toBuffer(), "avatar");

    expect(rest).toEqual([]);
    expect(avatar).toMatchObject({ suffix: "", contentType: "image/webp" });
    expect(await sizeOf(avatar.body)).toEqual({ width: 512, height: 512, format: "webp" });
  });

  it("makes a large and a small cover", async () => {
    const [large, small] = await processImage(await picture(3000, 2000).jpeg().toBuffer(), "cover");

    expect(large.suffix).toBe("");
    expect(await sizeOf(large.body)).toEqual({ width: 1600, height: 1067, format: "webp" });
    expect(small.suffix).toBe("-small");
    expect(await sizeOf(small.body)).toMatchObject({ width: 640, format: "webp" });
  });

  it("never enlarges a cover", async () => {
    const [large, small] = await processImage(await picture(400, 300).png().toBuffer(), "cover");

    expect(await sizeOf(large.body)).toMatchObject({ width: 400, height: 300 });
    expect(await sizeOf(small.body)).toMatchObject({ width: 400, height: 300 });
  });

  it("saves a QR code as a JPEG that banking apps can open", async () => {
    const [qr] = await processImage(await picture(2000, 2000).png().toBuffer(), "qr");

    expect(qr.contentType).toBe("image/jpeg");
    expect(await sizeOf(qr.body)).toEqual({ width: 1200, height: 1200, format: "jpeg" });
  });

  it("puts a see-through QR code on white, so it can still be scanned", async () => {
    const seeThrough = await picture(100, 100, { r: 0, g: 0, b: 0, alpha: 0 }).png().toBuffer();
    const [qr] = await processImage(seeThrough, "qr");

    const [red, green, blue] = await sharp(qr.body).raw().toBuffer();
    expect(Math.min(red, green, blue)).toBeGreaterThan(250);
  });

  it("turns a phone photo the right way up and drops its hidden details", async () => {
    const sideways = await picture(600, 400)
      .jpeg()
      .withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitudeRef: "N" } })
      .withMetadata({ orientation: 6 })
      .toBuffer();
    expect((await sharp(sideways).metadata()).exif).toBeDefined();

    const [large] = await processImage(sideways, "cover");

    const metadata = await sharp(large.body).metadata();
    expect(metadata).toMatchObject({ width: 400, height: 600 });
    expect(metadata.exif).toBeUndefined();
    expect(metadata.orientation).toBeUndefined();
  });

  it.each([
    ["text", async () => Buffer.from("not a photo")],
    ["an SVG", async () => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')],
    ["a GIF", () => picture(20, 20).gif().toBuffer()],
    ["a picture with far too many pixels", () => picture(10_000, 6_000).png().toBuffer()],
    ["a cut-off photo", async () => (await picture(900, 900).png().toBuffer()).subarray(0, 200)],
  ])("refuses %s", async (_, make) => {
    const attempt = processImage(await make(), "cover");
    await expect(attempt).rejects.toThrow(ValidationError);
    await expect(attempt).rejects.toThrow(NOT_A_PHOTO);
  });
});
