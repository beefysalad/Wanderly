import { ForbiddenError } from "@/src/lib/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Whether a request may use the session cookie. Browsers attach cookies to requests other sites start
 * too, so anything that can change data must say it comes from a page on this host.
 */
export function isFromThisSite(req: Request): boolean {
  if (SAFE_METHODS.has(req.method)) return true;
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || !URL.canParse(origin)) return false;
  return new URL(origin).host === host;
}

export function assertFromThisSite(req: Request): void {
  if (!isFromThisSite(req)) throw new ForbiddenError("This request didn't come from Wanderly");
}
