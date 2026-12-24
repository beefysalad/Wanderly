import { NextRequest, NextResponse } from "next/server";
import { readImageForm } from "@/src/app/api/upload/image/readImageForm";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { transformGroup } from "../../transformers";
import { removeGroupCoverService, setGroupCoverService } from "./services";

type Params = RouteContext<{ groupId: string }>;

async function putHandler(req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { groupId } = await params;
    const { file } = await readImageForm(req);
    const group = await setGroupCoverService(auth.decodedToken, groupId, file);
    return NextResponse.json({ group: transformGroup(group) });
  } catch (error) {
    return handleApiError(error);
  }
}

async function deleteHandler(_req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { groupId } = await params;
    const group = await removeGroupCoverService(auth.decodedToken, groupId);
    return NextResponse.json({ group: transformGroup(group) });
  } catch (error) {
    return handleApiError(error);
  }
}

const perUser = { key: (_req: NextRequest, auth: AuthContext) => auth.uid };

export const PUT = withAuth(withRateLimit("upload", putHandler, perUser));
export const DELETE = withAuth(withRateLimit("upload", deleteHandler, perUser));
