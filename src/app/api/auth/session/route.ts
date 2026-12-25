import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/src/lib/auth/session";
import { handleApiError } from "@/src/lib/handle-api-error";

/** GET /api/auth/session: who is signed in, or `user: null`. */
export async function GET(req: NextRequest) {
  try {
    const signedIn = await readSession(req);
    const response = NextResponse.json({ user: signedIn?.user ?? null });
    response.headers.set("Cache-Control", "no-store");
    return signedIn ? signedIn.finish(response) : response;
  } catch (error) {
    return handleApiError(error);
  }
}
