import { ValidationError } from "@/src/lib/errors";
import { MAX_IMAGE_BYTES } from "@/src/lib/utils/imageLimits";

// Multipart form overhead (boundary, field names) on top of the file itself.
const CONTENT_LENGTH_MARGIN_BYTES = 10 * 1024;

const TOO_BIG = "Photos must be smaller than 4MB";

/** Reads an upload's form and its `file`, refusing one that is too big before reading it. */
export async function readImageForm(req: Request): Promise<{ file: File; formData: FormData }> {
  if (Number(req.headers.get("content-length")) > MAX_IMAGE_BYTES + CONTENT_LENGTH_MARGIN_BYTES) {
    throw new ValidationError(TOO_BIG);
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) throw new ValidationError("No file provided");
  if (file.size > MAX_IMAGE_BYTES) throw new ValidationError(TOO_BIG);
  return { file, formData };
}
