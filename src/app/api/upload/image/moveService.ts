import type { ImageKind } from "@/src/lib/image-processing";
import { logger } from "@/src/lib/logger";
import { storeImage } from "@/src/lib/store-image";
import { findUserImage } from "../../profile/repository";
import { swapFirebasePhoto } from "./firebasePhoto";
import { listCloudinaryPhotos, listCloudinaryQrCodes, replaceQrCode, replaceUserPhoto } from "./repository";
import { deleteUnusedImages } from "./unused";

interface Move {
  id: string;
  url: string;
  kind: ImageKind;
  /** Switches to the copy; false when the image was changed meanwhile. */
  switchTo: (copy: string) => Promise<boolean>;
}

async function download(url: string): Promise<File> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Image request failed with status ${response.status}`);
  return new File([await response.blob()], "image");
}

/** Firebase goes first: signing in copies its photo to the row, which would bring the old address back. */
async function switchPhoto(user: { id: string; firebaseId: string; url: string }, copy: string): Promise<boolean> {
  await swapFirebasePhoto(user.firebaseId, user.url, copy);
  try {
    if (await replaceUserPhoto(user.id, user.url, copy)) return true;
  } catch (error) {
    await swapFirebasePhoto(user.firebaseId, copy, user.url);
    throw error;
  }
  await swapFirebasePhoto(user.firebaseId, copy, await findUserImage(user.firebaseId));
  return false;
}

async function moveImage({ url, kind, switchTo }: Move): Promise<boolean> {
  const copy = await storeImage(await download(url), kind);
  let moved = false;
  try {
    await download(copy);
    moved = await switchTo(copy);
  } finally {
    if (!moved) await deleteUnusedImages([copy]);
  }
  return moved;
}

/**
 * Copies the images still on Cloudinary to R2 and switches to the copies. Without `apply` it only counts them.
 * The originals stay where they are, and running it again picks up whatever is left.
 */
export async function moveImages({ apply }: { apply: boolean }) {
  const [photos, qrCodes] = await Promise.all([listCloudinaryPhotos(), listCloudinaryQrCodes()]);
  const moves: Move[] = [
    ...photos.map((user) => ({ ...user, kind: "avatar" as const, switchTo: (copy: string) => switchPhoto(user, copy) })),
    ...qrCodes.map(({ id, url }) => ({
      id,
      url,
      kind: "qr" as const,
      switchTo: (copy: string) => replaceQrCode(id, url, copy),
    })),
  ];
  const result = { found: moves.length, moved: 0, failed: 0 };
  if (!apply) return result;

  for (const move of moves) {
    try {
      if (await moveImage(move)) result.moved++;
    } catch (error) {
      result.failed++;
      logger.error("Failed to move an image", { kind: move.kind, id: move.id, error });
    }
  }
  return result;
}
