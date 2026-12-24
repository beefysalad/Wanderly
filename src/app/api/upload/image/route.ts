import { withAuth, type AuthContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { readImageForm } from "./readImageForm";
import { uploadFolderSchema } from "./schemas";
import { uploadImageService } from "./services";

async function postHandler(req: NextRequest, context: AuthContext) {
  try {
    const { file, formData } = await readImageForm(req);
    const folder = uploadFolderSchema.parse(formData.get("folder") || undefined);

    const result = await uploadImageService(file, folder, context.user?.id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withAuth(
  withRateLimit("upload", postHandler, {
    key: (_req, context: AuthContext) => context.uid,
  }),
);
