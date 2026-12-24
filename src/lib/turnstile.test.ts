import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const { assertHuman } = await import("./turnstile");

const mockFetch = vi.fn();
const req = new Request("http://localhost/api/x", { headers: { "x-forwarded-for": "1.2.3.4" } });
const answer = (body: object, ok = true) =>
  mockFetch.mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", mockFetch);
  vi.stubEnv("TURNSTILE_SECRET", "secret");
  vi.stubEnv("TURNSTILE_HOSTNAMES", "wanderly.quest, www.wanderly.quest");
});

describe("assertHuman", () => {
  it("accepts a token for the right action and hostname", async () => {
    answer({ success: true, action: "review", hostname: "wanderly.quest" });

    await expect(assertHuman(req, "tok", "review")).resolves.toBeUndefined();

    const body = mockFetch.mock.calls[0][1].body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({ secret: "secret", response: "tok", remoteip: "1.2.3.4" });
  });

  it.each([
    ["Cloudflare says no", { success: false, "error-codes": ["timeout-or-duplicate"] }],
    ["the token is for another form", { success: true, action: "signup", hostname: "wanderly.quest" }],
    ["the action is missing", { success: true, hostname: "wanderly.quest" }],
    ["the token is from another site", { success: true, action: "review", hostname: "evil.example" }],
    [
      "a test key is used where example.com isn't allowed",
      { success: true, hostname: "example.com", metadata: { result_with_testing_key: true } },
    ],
  ])("rejects when %s", async (_name, body) => {
    answer(body);

    await expect(assertHuman(req, "tok", "review")).rejects.toMatchObject({ status: 403 });
  });

  it("accepts the test keys, which report no action, when example.com is allowed", async () => {
    vi.stubEnv("TURNSTILE_HOSTNAMES", "example.com");
    answer({ success: true, hostname: "example.com", metadata: { result_with_testing_key: true } });

    await expect(assertHuman(req, "tok", "review")).resolves.toBeUndefined();
  });

  it("rejects when Cloudflare can't be reached or errors", async () => {
    mockFetch.mockRejectedValue(new Error("timeout"));
    await expect(assertHuman(req, "tok", "review")).rejects.toMatchObject({ status: 403 });

    answer({}, false);
    await expect(assertHuman(req, "tok", "review")).rejects.toMatchObject({ status: 403 });
  });

  it.each(["TURNSTILE_SECRET", "TURNSTILE_HOSTNAMES"])("rejects without calling Cloudflare when %s is unset", async (name) => {
    vi.stubEnv(name, "");

    await expect(assertHuman(req, "tok", "review")).rejects.toMatchObject({ status: 403 });
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
