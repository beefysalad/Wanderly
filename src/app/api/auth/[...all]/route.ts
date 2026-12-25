import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isFromThisSite } from "@/src/lib/auth/sameOrigin";
import { getAuth } from "@/src/lib/auth/server";
import { limit, withRateLimit, type LimiterName } from "@/src/lib/rate-limit";

/**
 * Better Auth's own endpoints, closed unless listed here. Sign-up, password and profile changes have
 * routes of their own, with the bot check, limits and clean-up these would skip.
 */
const GET_PATHS = new Set(["callback/google"]);
const POST_PATHS: Record<string, LimiterName | null> = {
  "sign-in/email": "sign-in",
  "sign-in/social": "sign-in",
  "sign-out": null,
  "firebase-session": "firebase-session",
};

type Context = { params: Promise<{ all: string[] }> };

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
const run = async (req: NextRequest) => {
  const response = await getAuth().handler(req);
  return new NextResponse(response.body, response);
};

/** Guessing one person's password from many places is slowed down too. */
async function tooManyForThisAccount(req: NextRequest): Promise<boolean> {
  const body = await req.clone().json().catch(() => null);
  if (typeof body?.email !== "string") return false;
  const account = createHash("sha256").update(body.email.trim().toLowerCase()).digest("hex");
  return !(await limit("sign-in-account", account)).allowed;
}

export async function GET(req: NextRequest, { params }: Context) {
  const path = (await params).all.join("/");
  return GET_PATHS.has(path) ? run(req) : notFound();
}

export async function POST(req: NextRequest, { params }: Context) {
  const path = (await params).all.join("/");
  if (!Object.hasOwn(POST_PATHS, path)) return notFound();
  if (!isFromThisSite(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // Better Auth reads forms too, which the limit per account below doesn't.
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ error: "Send JSON" }, { status: 415 });
  }

  const limiter = POST_PATHS[path];
  if (!limiter) return run(req);
  return withRateLimit(limiter, async (request: NextRequest) => {
    if (path === "sign-in/email" && (await tooManyForThisAccount(request))) {
      return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }
    return run(request);
  })(req);
}
