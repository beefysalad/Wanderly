import { NextRequest, NextResponse } from "next/server";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { answerSchema } from "./schemas";
import { saveAnswerService } from "./services";

async function putHandler(req: NextRequest, auth: AuthContext, { params }: RouteContext<{ tripId: string }>) {
  try {
    const { tripId } = await params;
    const body = answerSchema.parse(await req.json());
    await saveAnswerService(auth.decodedToken, tripId, body);
    return NextResponse.json(body);
  } catch (error) {
    return handleApiError(error);
  }
}

export const PUT = withAuth(putHandler);
