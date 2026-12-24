import { NextRequest, NextResponse } from "next/server";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { deleteIdeaService } from "../services";

type Params = RouteContext<{ tripId: string; ideaId: string }>;

async function deleteHandler(_req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { tripId, ideaId } = await params;
    await deleteIdeaService(auth.decodedToken, tripId, ideaId);
    return NextResponse.json({ message: "Idea deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}

export const DELETE = withAuth(deleteHandler);
