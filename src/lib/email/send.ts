import { after } from "next/server";
import { CONTACT_EMAIL } from "@/src/lib/app-info";
import { logger } from "@/src/lib/logger";
import type { EmailContent } from "./layout";

const RESEND_URL = "https://api.resend.com/emails";
const FROM = "Wanderly <hello@wanderly.quest>";
const TIMEOUT_MS = 10_000;

export const isEmailConfigured = () => !!process.env.RESEND_API_KEY;

/** Sends one email through Resend. This module is the only place that talks to it. */
export async function sendEmail(to: string, { subject, html, text }: EmailContent): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not configured");

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    // One recipient each, so nobody sees another person's address.
    body: JSON.stringify({ from: FROM, to: [to], reply_to: CONTACT_EMAIL, subject, html, text }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.ok) return;

  // Only the error's name: its message can repeat the address.
  const body = await response.json().catch(() => null);
  throw new Error(`Resend answered ${response.status} (${body?.name ?? "unknown"})`);
}

/** Runs once the response is sent, so a slow or failed email never delays or breaks a request. */
export function emailLater(name: string, work: () => Promise<void>) {
  try {
    after(async () => {
      try {
        await work();
      } catch (error) {
        logger.error("Email failed", { email: name, error });
      }
    });
  } catch (error) {
    logger.error("Email could not be scheduled", { email: name, error });
  }
}
