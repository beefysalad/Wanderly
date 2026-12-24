import { logger } from "@/src/lib/logger";

/** Saves an image from another site as a file. False when it couldn't be fetched. */
export async function downloadImage(src: string, filename: string): Promise<boolean> {
  try {
    const blob = await (await fetch(src)).blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    logger.error("Failed to download image", error);
    return false;
  }
}
