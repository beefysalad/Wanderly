import { ForbiddenError } from "./errors";
import { logger } from "./logger";
import { getClientIP } from "./rate-limit";
import type { TurnstileAction } from "./turnstile-token";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 10_000;

interface VerifyResult {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
  metadata?: { result_with_testing_key?: boolean };
}

function allowedHostnames(): string[] {
  return (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((hostname) => hostname.trim())
    .filter(Boolean);
}

async function verify(secret: string, token: string, ip: string): Promise<VerifyResult> {
  const body = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);

  const response = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Turnstile siteverify answered ${response.status}`);
  return response.json();
}

/**
 * Throws a 403 unless Cloudflare confirms the token came from a person on this form of this site.
 * Fails CLOSED: missing keys or an unreachable Cloudflare reject the request.
 */
export async function assertHuman(req: Request, token: string, action: TurnstileAction): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET;
  const hostnames = allowedHostnames();
  if (!secret || hostnames.length === 0) {
    logger.error("Turnstile rejected a request: TURNSTILE_SECRET or TURNSTILE_HOSTNAMES is not set");
    throw new ForbiddenError("The security check isn't available right now. Please try again later.");
  }

  let result: VerifyResult;
  try {
    result = await verify(secret, token, getClientIP(req));
  } catch (error) {
    logger.error("Turnstile verification failed", { action, error });
    throw new ForbiddenError("The security check isn't available right now. Please try again later.");
  }

  // Cloudflare's test keys never report an action. They report example.com as the hostname, which
  // production doesn't allow, so this can't be used to skip the check there.
  const actionMatches = result.action === action || result.metadata?.result_with_testing_key === true;

  if (!result.success || !actionMatches || !hostnames.includes(result.hostname ?? "")) {
    logger.warn("Turnstile rejected a request", {
      expectedAction: action,
      action: result.action,
      hostname: result.hostname,
      errorCodes: result["error-codes"],
    });
    throw new ForbiddenError("The security check didn't pass. Please try again.");
  }
}
