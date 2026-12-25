import { NextRequest, NextResponse } from "next/server";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { transformActivity } from "../../../../../groups/transformers";
import { planIdeaSchema } from "../../schemas";
import { planIdeaService } from "../../services";

type Params = RouteContext<{ tripId: string; ideaId: string }>;

async function postHandler(req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { tripId, ideaId } = await params;
    const body = planIdeaSchema.parse(await req.json());
    const activity = await planIdeaService(auth.decodedToken, tripId, ideaId, body);
    return NextResponse.json({ activity: transformActivity(activity) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export const POST = withAuth(postHandler);
