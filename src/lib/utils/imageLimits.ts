/** The largest photo the server takes. Vercel refuses requests over 4.5MB before they reach us. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export const NOT_A_PHOTO = "That file isn't a photo we can use. Try a JPG, PNG or WebP.";
