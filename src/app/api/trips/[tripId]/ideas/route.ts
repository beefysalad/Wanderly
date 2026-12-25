import { NextRequest, NextResponse } from "next/server";
import { withOptionalAuth, type OptionalAuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { ForbiddenError } from "@/src/lib/errors";
import { handleApiError } from "@/src/lib/handle-api-error";
import { createIdeaSchema } from "./schemas";
import { addIdeaService, listIdeasForGuestService, listIdeasService } from "./services";
import { transformIdeas } from "./transformers";

type Params = RouteContext<{ tripId: string }>;

async function getHandler(_req: NextRequest, context: OptionalAuthContext, { params }: Params) {
  try {
    const { tripId } = await params;
    const { ideas, viewerId } =
      context.isGuest && context.guestGroupId
        ? await listIdeasForGuestService(context.guestGroupId, tripId)
        : await listIdeasService(context.decodedToken, tripId);
    return NextResponse.json({ ideas: transformIdeas(ideas, viewerId) });
  } catch (error) {
    return handleApiError(error);
  }
}

async function postHandler(req: NextRequest, context: OptionalAuthContext, { params }: Params) {
  try {
    if (context.isGuest) throw new ForbiddenError("Guests can't add ideas");
    const { tripId } = await params;
    const body = createIdeaSchema.parse(await req.json());
    const { id } = await addIdeaService(context.decodedToken, tripId, body);
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export const GET = withOptionalAuth(getHandler);
export const POST = withOptionalAuth(postHandler);
