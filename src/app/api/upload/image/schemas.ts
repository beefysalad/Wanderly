import { z } from "zod";

// The only kinds of photo this route takes. Group covers have their own route.
export const UPLOAD_FOLDERS = ["expenses/qr-codes", "users/avatars"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const uploadFolderSchema = z.enum(UPLOAD_FOLDERS).default("expenses/qr-codes");
