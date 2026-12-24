import sharp, { type Sharp } from "sharp";
import { ValidationError } from "./errors";
import { NOT_A_PHOTO } from "./utils/imageLimits";

export type ImageKind = "avatar" | "qr" | "cover";

export interface ProcessedImage {
  body: Buffer;
  /** Goes after the file's name: a cover has a second, small copy. */
  suffix: string;
  contentType: string;
}

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

/** A small file can unpack into an enormous picture and use up the server's memory. */
const MAX_PIXELS = 50_000_000;

const webp = async (photo: Sharp, suffix = ""): Promise<ProcessedImage> => ({
  body: await photo.webp({ quality: 80 }).toBuffer(),
  suffix,
  contentType: "image/webp",
});

/** Every version of a photo we keep. Saving again also drops hidden details such as where it was taken. */
function versions(photo: Sharp, kind: ImageKind): Promise<ProcessedImage[]> {
  const fitWidth = (width: number) => photo.clone().resize({ width, withoutEnlargement: true });

  switch (kind) {
    case "avatar":
      return Promise.all([webp(photo.resize(512, 512, { fit: "cover" }))]);
    case "cover":
      return Promise.all([webp(fitWidth(1600)), webp(fitWidth(640), "-small")]);
    case "qr":
      return photo
        .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
        .toBuffer()
        .then((body) => [{ body, suffix: "", contentType: "image/jpeg" }]);
  }
}

/** Checks that a file really is a photo, turns it the right way up and makes the sizes we store. */
export async function processImage(input: Buffer, kind: ImageKind): Promise<ProcessedImage[]> {
  try {
    const photo = sharp(input, { limitInputPixels: MAX_PIXELS });
    const { format } = await photo.metadata();
    if (!format || !ALLOWED_FORMATS.has(format)) throw new Error(`Unsupported format: ${format}`);

    return await versions(photo.rotate(), kind);
  } catch {
    throw new ValidationError(NOT_A_PHOTO);
  }
}
