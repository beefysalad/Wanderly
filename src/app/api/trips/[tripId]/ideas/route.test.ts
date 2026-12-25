import type { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
vi.mock("@/src/lib/auth/with-auth", () => {
  const wrap = (handler: (...a: unknown[]) => unknown) => (req: unknown, context: unknown) => handler(req, auth(), context);
  return { withAuth: wrap, withOptionalAuth: wrap };
});
const services = { addIdeaService: vi.fn(), listIdeasService: vi.fn(), listIdeasForGuestService: vi.fn() };
vi.mock("./services", () => services);

const { GET, POST } = await import("./route");
const context = { params: Promise.resolve({ tripId: "t1" }) };
const request = { json: async () => ({ title: "Surf" }) } as unknown as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  auth.mockReturnValue({ isGuest: true, guestGroupId: "g1", decodedToken: {} });
  services.listIdeasForGuestService.mockResolvedValue({ ideas: [], viewerId: null });
});

describe("a guest", () => {
  it("can read ideas through their group's token", async () => {
    const response = await GET(request, context);
    expect(response.status).toBe(200);
    expect(services.listIdeasForGuestService).toHaveBeenCalledWith("g1", "t1");
  });

  it("can't add one", async () => {
    const response = await POST(request, context);
    expect(response.status).toBe(403);
    expect(services.addIdeaService).not.toHaveBeenCalled();
  });
});
