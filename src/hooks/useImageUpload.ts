import { useCallback, useState, type ChangeEvent } from "react";
import type { UploadFolder } from "@/src/app/api/upload/image/schemas";
import api from "@/src/lib/axios";
import { logger } from "@/src/lib/logger";
import { MAX_PICKED_BYTES } from "@/src/lib/utils/imageLimits";
import { photoErrorMessage, shrinkImage } from "@/src/lib/utils/shrinkImage";

/** Why this file can't be uploaded, or null when it can. */
export function imageFileProblem(file: Pick<File, "type" | "size">): string | null {
  if (!file.type.startsWith("image/")) return "File must be an image";
  if (file.size > MAX_PICKED_BYTES) return "Photos must be smaller than 25MB";
  return null;
}

interface UseImageUploadOptions {
  folder: UploadFolder;
  /** Called with a valid file before it is sent, e.g. to show a preview. */
  onStart?: (file: File) => void;
  onUploaded: (url: string) => void;
}

/** Checks and uploads the image picked in a file input. Pass stable callbacks. */
export function useImageUpload({ folder, onStart, onUploaded }: UseImageUploadOptions) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageUpload = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Cleared so that picking the same file again, say after a failed upload, counts as a change.
      event.target.value = "";
      if (!file) return;

      const problem = imageFileProblem(file);
      setUploadError(problem);
      if (problem) return;

      setUploading(true);
      onStart?.(file);
      try {
        const formData = new FormData();
        formData.append("file", await shrinkImage(file));
        formData.append("folder", folder);
        const response = await api.post<{ url: string }>("/upload/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        onUploaded(response.data.url);
      } catch (error) {
        logger.error("Failed to upload image", error);
        setUploadError(photoErrorMessage(error, "Failed to upload image. Please try again."));
      } finally {
        setUploading(false);
      }
    },
    [folder, onStart, onUploaded],
  );

  return { uploading, uploadError, setUploadError, handleImageUpload };
}
