import { logger } from "@/src/lib/logger";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp" };

/** Saves an image from another site as a file; `name` has no extension. False when it couldn't be fetched. */
export async function downloadImage(src: string, name: string): Promise<boolean> {
  try {
    // The browser's cached copy came from an <img>, without the headers that let a script read it.
    const response = await fetch(src, { cache: "no-store" });
    if (!response.ok) throw new Error(`Image request failed with status ${response.status}`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}.${EXTENSIONS[blob.type] ?? "png"}`;
    link.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    logger.error("Failed to download image", error);
    return false;
  }
}
