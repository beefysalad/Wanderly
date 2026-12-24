import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFindMany = vi.fn();
const mockCreate = vi.fn();

vi.mock("@/src/lib/prisma", () => ({
  default: {
    review: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));

const { createReview, findReviewsPage } = await import("./repository");

const PUBLIC_FIELDS = { id: true, rating: true, comment: true, name: true, createdAt: true };

beforeEach(() => {
  vi.clearAllMocks();
});

// Both results go straight to the browser from a public route, so a reviewer's email must never be read.
describe("reviews repository", () => {
  it("lists reviews with their public fields only", async () => {
    await findReviewsPage({ where: {}, skip: 0, take: 10 });

    expect(mockFindMany.mock.calls[0][0].select).toEqual(PUBLIC_FIELDS);
  });

  it("returns a new review with its public fields only", async () => {
    await createReview({ rating: 5, comment: "Great trip!", name: null, email: "someone@example.com" });

    expect(mockCreate.mock.calls[0][0].select).toEqual(PUBLIC_FIELDS);
  });
});
