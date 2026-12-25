import { downloadBlob } from "@/src/lib/export/download";
import { logger } from "@/src/lib/logger";

export const saveFiles = (files: File[]) => files.forEach((file) => downloadBlob(file, file.name));

export const canShareFiles = (files: File[]) => files.length > 0 && !!navigator.canShare?.({ files });

/** Opens the phone's share menu, or downloads the files where there is none. */
export async function shareFiles(files: File[]) {
  if (!canShareFiles(files)) {
    saveFiles(files);
    return;
  }
  try {
    await navigator.share({ files });
  } catch (error) {
    // Closing the share menu lands here too, and needs no message.
    if (error instanceof DOMException && error.name === "AbortError") return;
    logger.warn("Failed to share an image", { error });
    saveFiles(files);
  }
}
