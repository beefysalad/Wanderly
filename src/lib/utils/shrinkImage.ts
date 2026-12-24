import { apiErrorMessage } from "./apiErrorMessage";
import { MAX_IMAGE_BYTES, NOT_A_PHOTO } from "./imageLimits";

const MAX_SIDE = 2000;

class UnreadablePhotoError extends Error {
  constructor() {
    super(NOT_A_PHOTO);
  }
}

/** What to tell someone when their photo couldn't be prepared or uploaded. */
export function photoErrorMessage(error: unknown, fallback: string): string {
  return error instanceof UnreadablePhotoError ? error.message : apiErrorMessage(error, fallback);
}

/** The size a picture gets when its long side may be at most `max`. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  const side = (length: number) => Math.max(1, Math.round(length * scale));
  return { width: side(width), height: side(height) };
}

/** Makes a photo small enough to upload. Runs in the browser; one that is small already comes back as it is. */
export async function shrinkImage(file: File): Promise<File> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UnreadablePhotoError();
  }

  try {
    const { width, height } = fitWithin(picture.width, picture.height, MAX_SIDE);
    if (width === picture.width && height === picture.height && file.size <= MAX_IMAGE_BYTES) return file;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new UnreadablePhotoError();
    // JPEG has no see-through pixels; without this they would turn black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(picture, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) throw new UnreadablePhotoError();
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } finally {
    picture.close();
  }
}
