import { randomUUID } from "node:crypto";
import { ValidationError } from "./errors";
import { processImage, type ImageKind } from "./image-processing";
import { deleteImage, putImage } from "./image-storage";
import { logger } from "./logger";
import { MAX_IMAGE_BYTES } from "./utils/imageLimits";
import { imageBaseUrl } from "./utils/imageUrl";

// `imageKeyFromUrl` only recognises these folders and extensions.
const PLACES: Record<ImageKind, { folder: string; extension: string }> = {
  avatar: { folder: "avatars", extension: "webp" },
  qr: { folder: "qr", extension: "jpg" },
  cover: { folder: "covers", extension: "webp" },
};

/** Checks, resizes and stores an uploaded photo. Returns the address of the full-size version. */
export async function storeImage(file: File, kind: ImageKind): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new ValidationError("Photos must be smaller than 4MB");

  const base = imageBaseUrl();
  if (!base) throw new Error("NEXT_PUBLIC_IMAGE_BASE_URL is not set");

  const images = await processImage(Buffer.from(await file.arrayBuffer()), kind);
  const { folder, extension } = PLACES[kind];
  const name = `${folder}/${randomUUID()}`;
  const files = images.map((image) => ({ ...image, key: `${name}${image.suffix}.${extension}` }));

  const uploads = await Promise.allSettled(files.map(({ key, body, contentType }) => putImage(key, body, contentType)));
  const failed = uploads.find((upload) => upload.status === "rejected");
  if (failed) {
    await Promise.all(
      files.map(({ key }) => deleteImage(key).catch((error) => logger.warn("Couldn't clean up an upload", { key, error }))),
    );
    throw failed.reason;
  }

  return `${base}/${name}.${extension}`;
}
