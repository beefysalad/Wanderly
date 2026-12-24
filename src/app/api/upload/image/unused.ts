import { deleteImage } from "@/src/lib/image-storage";
import { logger } from "@/src/lib/logger";
import { imageKeyFromUrl, smallCoverUrl } from "@/src/lib/utils/imageUrl";
import { isImageInUse } from "./repository";

async function deleteIfUnused(url: string) {
  const key = imageKeyFromUrl(url);
  if (!key) return;

  try {
    if (await isImageInUse(url)) return;
    const keys = key.startsWith("covers/") ? [key, smallCoverUrl(key)] : [key];
    await Promise.all(keys.map((name) => deleteImage(name)));
  } catch (error) {
    logger.error("Failed to delete an unused image", { key, error });
  }
}

/**
 * Deletes stored images that nothing shows any more. Read their addresses before the change that drops
 * them and call this after it succeeds. Never throws: a leftover file mustn't fail the user's request.
 *
 * Profiles and expenses take an image address from the browser, so someone could save another person's
 * image as their own and then replace it. The check for remaining uses keeps that from deleting the file.
 */
export async function deleteUnusedImages(urls: (string | null | undefined)[]): Promise<void> {
  const unique = new Set(urls.filter((url): url is string => !!url));
  await Promise.all([...unique].map(deleteIfUnused));
}
