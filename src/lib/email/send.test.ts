import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/src/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
let work: (() => Promise<void>) | undefined;
vi.mock("next/server", () => ({ after: (fn: () => Promise<void>) => void (work = fn) }));

const { emailLater, sendEmail } = await import("./send");
const { logger } = await import("@/src/lib/logger");

const email = { subject: "Hi", html: "<p>Hi</p>", text: "Hi" };
const mockFetch = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  work = undefined;
  mockFetch.mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", mockFetch);
  vi.stubEnv("RESEND_API_KEY", "re_test");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sendEmail", () => {
  it("sends from Wanderly to one person, as HTML and as text", async () => {
    await sendEmail("maya@x.com", email);

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    expect(JSON.parse(init.body)).toMatchObject({
      from: "Wanderly <noreply@wanderly.quest>",
      to: ["maya@x.com"],
      ...email,
    });
  });

  it("throws without the address when Resend refuses", async () => {
    mockFetch.mockResolvedValue(new Response(JSON.stringify({ name: "validation_error" }), { status: 422 }));
    await expect(sendEmail("maya@x.com", email)).rejects.toThrow("Resend answered 422 (validation_error)");
  });

  it("throws while there is no key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(sendEmail("maya@x.com", email)).rejects.toThrow("RESEND_API_KEY");
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

describe("emailLater", () => {
  it("waits for the response and never throws", async () => {
    emailLater("welcome", async () => {
      throw new Error("down");
    });
    expect(logger.error).not.toHaveBeenCalled();
    await expect(work?.()).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalled();
  });
});
