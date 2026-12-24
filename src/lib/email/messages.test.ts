import { describe, expect, it } from "vitest";
import { CONTACT_EMAIL } from "@/src/lib/app-info";
import { passwordResetEmail, welcomeEmail } from "./messages";

describe("passwordResetEmail", () => {
  it("carries the link in both versions, escaped in the HTML", () => {
    const link = "https://x.firebaseapp.com/__/auth/action?mode=resetPassword&oobCode=abc";
    const { html, text } = passwordResetEmail(link);
    expect(html).toContain('href="https://x.firebaseapp.com/__/auth/action?mode=resetPassword&amp;oobCode=abc"');
    expect(text).toContain(link);
  });
});

describe("welcomeEmail", () => {
  it("says where to write, since nobody reads replies", () => {
    expect(welcomeEmail("Maya").text).toContain(CONTACT_EMAIL);
  });

  it.each([
    ["Maya Santos", "Welcome, Maya"],
    ["José", "Welcome, José"],
    ["Anne-Marie O'Neil", "Welcome, Anne-Marie"],
  ])("greets %s by first name", (name, heading) => {
    expect(welcomeEmail(name).text).toContain(heading);
  });

  // Anyone can sign up with someone else's address, so the name must not carry a message to them.
  it.each(["", "www.win-money.example claim now", "https://evil.example", "<b>Hi</b>", "A".repeat(60)])(
    "leaves out %j",
    (name) => {
      const { html, text } = welcomeEmail(name);
      expect(text).toContain("Welcome to Wanderly");
      if (name) {
        expect(text).not.toContain(name.split(" ")[0]);
        expect(html).not.toContain(name.split(" ")[0]);
      }
    },
  );
});

describe("every email", () => {
  it("says who makes Wanderly under the logo", () => {
    expect(welcomeEmail("Maya").html).toMatch(/Wanderly<br>\s*<span[^>]*>by Patrick<\/span>/);
  });
});
