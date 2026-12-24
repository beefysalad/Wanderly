import type { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";

vi.mock("@/src/lib/auth/with-auth", () => ({
  withAuth: (handler: (...a: unknown[]) => unknown) => (req: unknown, context: unknown) => handler(req, { decodedToken: {} }, context),
}));
vi.mock("@/src/lib/rate-limit", () => ({ withRateLimit: (_name: string, handler: unknown) => handler }));
vi.mock("@/src/app/api/upload/image/readImageForm", () => ({ readImageForm: async () => ({ file: {} }) }));
const trip = {
  id: "t1",
  name: "Siargao",
  status: "planning",
  answers: [],
  activities: [],
  createdAt: new Date(0),
  creator: { id: "u4", name: "", email: "dee@x.com" },
};
vi.mock("./services", () => ({ setTripCoverService: async () => trip, removeTripCoverService: async () => trip }));

const { DELETE, PUT } = await import("./route");
const context = { params: Promise.resolve({ tripId: "t1" }) };

it("answers without anyone's email", async () => {
  for (const handler of [PUT, DELETE]) {
    const body = await (await handler({} as NextRequest, context)).json();
    expect(body.trip.createdBy).toBe("dee");
    expect(JSON.stringify(body)).not.toContain("@");
  }
});
