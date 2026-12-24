import { NextRequest, NextResponse } from "next/server";
import { readImageForm } from "@/src/app/api/upload/image/readImageForm";
import { withAuth, type AuthContext, type RouteContext } from "@/src/lib/auth/with-auth";
import { handleApiError } from "@/src/lib/handle-api-error";
import { withRateLimit } from "@/src/lib/rate-limit";
import { transformTrip } from "../../../groups/transformers";
import { removeTripCoverService, setTripCoverService } from "./services";

type Params = RouteContext<{ tripId: string }>;

async function putHandler(req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { tripId } = await params;
    const { file } = await readImageForm(req);
    const trip = await setTripCoverService(auth.decodedToken, tripId, file);
    return NextResponse.json({ trip: transformTrip(trip) });
  } catch (error) {
    return handleApiError(error);
  }
}

async function deleteHandler(_req: NextRequest, auth: AuthContext, { params }: Params) {
  try {
    const { tripId } = await params;
    const trip = await removeTripCoverService(auth.decodedToken, tripId);
    return NextResponse.json({ trip: transformTrip(trip) });
  } catch (error) {
    return handleApiError(error);
  }
}

const perUser = { key: (_req: NextRequest, auth: AuthContext) => auth.uid };

export const PUT = withAuth(withRateLimit("upload", putHandler, perUser));
export const DELETE = withAuth(withRateLimit("upload", deleteHandler, perUser));
