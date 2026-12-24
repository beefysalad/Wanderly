import { CONTACT_EMAIL, SITE_URL } from "@/src/lib/app-info";
import { buildEmail, type EmailContent } from "./layout";

export function passwordResetEmail(link: string): EmailContent {
  return buildEmail({
    subject: "Reset your Wanderly password",
    preview: "Use this link to choose a new password.",
    heading: "Pick a new password",
    paragraphs: ["Someone asked to reset the password for your Wanderly account. If that was you, use the button below."],
    button: { label: "Reset password", url: link },
    note: "If it wasn't you, ignore this email and your password stays the same. The link works once and expires soon.",
  });
}

/**
 * The first name, or nothing when it doesn't look like one. Anyone can sign up with someone else's
 * address, so whatever they typed as a name must not become a message to that person.
 */
function firstName(name: string): string | null {
  const first = name.trim().split(/\s+/)[0];
  return /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? first : null;
}

export function welcomeEmail(name: string): EmailContent {
  const first = firstName(name);
  return buildEmail({
    subject: "Welcome to Wanderly",
    preview: "Start a group, plan the days and split the costs.",
    heading: first ? `Welcome, ${first}` : "Welcome to Wanderly",
    paragraphs: [
      "Your account is ready. Start a group, share its code with your friends, then plan the days and split the costs in one place.",
    ],
    button: { label: "Open Wanderly", url: `${SITE_URL}/dashboard` },
    note: `Didn't sign up? Someone may have typed your address by mistake. Email ${CONTACT_EMAIL} and we'll remove the account.`,
  });
}

