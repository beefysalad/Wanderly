import { SITE_URL } from "@/src/lib/app-info";

/**
 * This deployment's own address, for links that only work with its database. Never taken from
 * the request, whose Host header anyone can set.
 */
export function appUrl(): string {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_ENV === "production") return SITE_URL;
  return process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
}
