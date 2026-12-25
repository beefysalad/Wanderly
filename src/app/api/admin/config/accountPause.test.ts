import { beforeEach, expect, it, vi } from "vitest";

const mockFind = vi.fn();
vi.mock("./repository", () => ({ findAppConfig: (...a: unknown[]) => mockFind(...a) }));

const { assertAccountChangesOpen } = await import("./accountPause");

beforeEach(() => vi.resetAllMocks());

it.each([null, { value: false }, { value: "true" }])("lets changes through when not paused (%j)", async (config) => {
  mockFind.mockResolvedValue(config);
  await expect(assertAccountChangesOpen()).resolves.toBeUndefined();
  expect(mockFind).toHaveBeenCalledWith("account-changes-paused");
});

it("refuses them while paused", async () => {
  mockFind.mockResolvedValue({ value: true });
  await expect(assertAccountChangesOpen()).rejects.toMatchObject({ status: 423 });
});
