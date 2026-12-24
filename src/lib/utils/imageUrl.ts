import { z } from "zod";

const MAX_IMAGE_URL_LENGTH = 2048;

// Cloudinary (uploads from before R2) and Google (avatars from Firebase/Google sign-in).
const ALLOWED_IMAGE_HOSTS = new Set(["res.cloudinary.com", "lh3.googleusercontent.com"]);

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const IMAGE_KEY = new RegExp(`^(?:(?:avatars|covers)/${UUID}\\.webp|qr/${UUID}\\.jpg)$`);

/** Where uploaded images are served from, or null when it isn't set up. */
export function imageBaseUrl(): string | null {
  return process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "") || null;
}

/**
 * The stored file behind one of our image addresses, or null for anything else. Only the exact
 * address we hand out counts, so a variation of someone's address can't be used to delete their file.
 */
export function imageKeyFromUrl(url: string): string | null {
  const base = imageBaseUrl();
  if (!base || !url.startsWith(`${base}/`)) return null;

  const key = url.slice(base.length + 1);
  return IMAGE_KEY.test(key) ? key : null;
}

/** The small copy of a group's cover, for cards and lists. */
export function smallCoverUrl(url: string): string {
  return url.replace(/\.webp$/, "-small.webp");
}

/** Empty string means "no image" and is left to the field's own required/optional handling. */
export function isAllowedImageUrl(value: string): boolean {
  if (value === "") return true;
  if (value.length > MAX_IMAGE_URL_LENGTH) return false;

  if (imageKeyFromUrl(value)) return true;

  try {
    return ALLOWED_IMAGE_HOSTS.has(new URL(value).hostname);
  } catch {
    return false;
  }
}

/** A Zod field for a user-supplied image URL: must be empty, or an image we host. */
export const imageUrlSchema = z
  .string()
  .refine(isAllowedImageUrl, "Image URL isn't one we host");
