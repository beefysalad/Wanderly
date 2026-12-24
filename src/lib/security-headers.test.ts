import { afterEach, describe, expect, it, vi } from "vitest";
import { securityHeaders } from "./security-headers";

const byKey = (headers: { key: string; value: string }[]) =>
  Object.fromEntries(headers.map((h) => [h.key, h.value]));

afterEach(() => vi.unstubAllEnvs());

describe("securityHeaders", () => {
  it("allows our image address to be shown and downloaded, when there is one", () => {
    vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "https://img.test");
    const csp = byKey(securityHeaders())["Content-Security-Policy-Report-Only"];
    expect(csp).toMatch(/img-src [^;]*https:\/\/img\.test/);
    expect(csp).toMatch(/connect-src [^;]*https:\/\/img\.test/);

    vi.stubEnv("NEXT_PUBLIC_IMAGE_BASE_URL", "");
    expect(byKey(securityHeaders())["Content-Security-Policy-Report-Only"]).not.toMatch(/null|undefined/);
  });

  it("sets the baseline hardening headers", () => {
    const h = byKey(securityHeaders());

    expect(h["X-Content-Type-Options"]).toBe("nosniff");
    expect(h["X-Frame-Options"]).toBe("DENY");
    expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["Strict-Transport-Security"]).toContain("max-age=");
    expect(h["Permissions-Policy"]).toContain("camera=()");
  });

  it("ships the CSP as report-only so nothing breaks while it is tuned", () => {
    const h = byKey(securityHeaders());

    expect(h["Content-Security-Policy-Report-Only"]).toBeDefined();
    expect(h["Content-Security-Policy"]).toBeUndefined();
  });

  it("allows Cloudinary images and forbids framing and plugins", () => {
    const csp = byKey(securityHeaders())["Content-Security-Policy-Report-Only"];

    expect(csp).toContain("img-src 'self' data: blob: https://res.cloudinary.com");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("allows the Turnstile script and its frame", () => {
    const csp = byKey(securityHeaders())["Content-Security-Policy-Report-Only"];

    expect(csp).toMatch(/script-src [^;]*https:\/\/challenges\.cloudflare\.com/);
    expect(csp).toMatch(/frame-src [^;]*https:\/\/challenges\.cloudflare\.com/);
  });

  it("reports violations to the CSP report endpoint", () => {
    const csp = byKey(securityHeaders())["Content-Security-Policy-Report-Only"];

    expect(csp).toContain("report-uri /api/csp-report");
  });

  it("lets the browser reach Ably, including its fallback domain", () => {
    const csp = byKey(securityHeaders())["Content-Security-Policy-Report-Only"];

    for (const source of ["https://*.ably.net", "wss://*.ably.net", "https://*.ably-realtime.com", "wss://*.ably-realtime.com"]) {
      expect(csp).toContain(source);
    }
  });
});
