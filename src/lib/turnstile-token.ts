import { z } from "zod";

// Apart from turnstile.ts because the browser's form schemas need it, and that file is server-only.

/** Which form a token was made for, so one solved on a form can't be spent on another. */
export type TurnstileAction = "review" | "signup";

/** The token field for request bodies. Cloudflare's tokens are at most 2048 characters. */
export const turnstileTokenSchema = z.string().min(1).max(2048);
