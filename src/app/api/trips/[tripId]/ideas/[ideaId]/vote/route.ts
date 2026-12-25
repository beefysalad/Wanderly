import { NextRequest, NextResponse } from "next/server";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { voteSchema } from "../../schemas";
import { voteService } from "../../services";

type Params = RouteContext<{ tripId: string; ideaId: string }>;

async function putHandler(req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { tripId, ideaId } = await params;
    const body = voteSchema.parse(await req.json());
    await voteService(auth.decodedToken, tripId, ideaId, body);
    return NextResponse.json(body);
  } catch (error) {
    return handleApiError(error);
  }
}

export const PUT = withAuth(putHandler);
