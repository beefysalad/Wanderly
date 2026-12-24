import type { ImageKind } from "@/src/lib/image-processing";
import { logger } from "@/src/lib/logger";
import { storeImage } from "@/src/lib/store-image";
import type { UploadFolder } from "./schemas";

const KINDS: Record<UploadFolder, ImageKind> = {
  "users/avatars": "avatar",
  "expenses/qr-codes": "qr",
};

export async function uploadImageService(file: File, folder: UploadFolder, userId?: string) {
  const url = await storeImage(file, KINDS[folder]);

  logger.info("Image uploaded", { folder, userId });
  return { url };
}
