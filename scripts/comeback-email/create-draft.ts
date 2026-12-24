/**
 * Puts the comeback email into Resend as a DRAFT broadcast. It never sends anything: that is done by
 * hand in the Resend dashboard, after a test email.
 *
 *   RESEND_FULL_KEY=... npx tsx scripts/comeback-email/create-draft.ts <segment id>
 *
 * The key needs "Full access" (the app's own keys can only send). Delete it from Resend afterwards.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

async function main() {
  const key = process.env.RESEND_FULL_KEY;
  const segmentId = process.argv[2];
  if (!key || !segmentId) throw new Error("Usage: RESEND_FULL_KEY=... npx tsx scripts/comeback-email/create-draft.ts <segment id>");

  const response = await fetch("https://api.resend.com/broadcasts", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      segment_id: segmentId,
      name: "Comeback email",
      from: "Wanderly <noreply@wanderly.quest>",
      subject: "I rebuilt Wanderly. Come see it.",
      html: readFileSync(join(__dirname, "email.html"), "utf8"),
      send: false,
    }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${body?.message ?? "no details"}`);
  console.log(`Draft created (${body.id}). Nothing was sent. Open Broadcasts in Resend to test and send it.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
