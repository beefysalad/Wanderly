import "dotenv/config";
import { importStatus } from "@/src/lib/auth/firebase-import/changes";
import { planImport, type FirebaseAccount, type SignInMethod } from "@/src/lib/auth/firebase-import/plan";
import { listUserRows, saveImport } from "@/src/lib/auth/firebase-import/repository";
import { userAuth } from "@/src/lib/firebase-admin";
import prisma from "@/src/lib/prisma";

// Copies how people sign in (password hashes, Google ids, last sign-in) from Firebase to our database.
// Firebase itself is only read. Only reports unless it gets --apply:
//   npx tsx scripts/import-firebase-users.ts [--apply]
const apply = process.argv.includes("--apply");
const PAGE_SIZE = 1000;

async function listFirebaseAccounts(): Promise<FirebaseAccount[]> {
  if (!userAuth) throw new Error("Firebase Admin is not configured");
  const accounts: FirebaseAccount[] = [];
  let pageToken: string | undefined;
  do {
    const page = await userAuth.listUsers(PAGE_SIZE, pageToken);
    accounts.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return accounts;
}

async function main() {
  console.log(`Database: ${new URL(process.env.DATABASE_URL ?? "").host}`);
  console.log(`Firebase: ${process.env.FIREBASE_PROJECT_ID}\n`);

  const [rows, accounts] = await Promise.all([listUserRows(), listFirebaseAccounts()]);
  const { users, problems, notes } = planImport(rows, accounts);
  const copied = new Map(rows.map((row) => [row.id, row.accounts as SignInMethod[]]));

  for (const user of users) {
    const methods = user.methods.map(({ providerId }) => (providerId === "google" ? "Google" : "password")).join(" + ");
    const flags = [user.emailVerified ? "verified" : "not verified", ...(user.disabled ? ["disabled"] : [])].join(", ");
    const lastLogin = user.lastLoginAt?.toISOString().slice(0, 10) ?? "never";
    const status = importStatus(user, copied.get(user.userId) ?? []);
    console.log(`${user.email}: ${methods || "nothing"}, ${flags}, last login ${lastLogin} [${status}]`);
  }
  console.log(`\nUsers in the database: ${rows.length}, in Firebase: ${accounts.length}, to copy: ${users.length}`);
  for (const note of notes) console.log(`Note: ${note}`);
  for (const problem of problems) console.log(`PROBLEM: ${problem}`);

  if (problems.length > 0) {
    console.log("\nNothing was changed. Sort out the problems above first.");
    process.exitCode = 1;
    return;
  }
  if (!apply) {
    console.log("\nNothing was changed. Add --apply to copy them.");
    return;
  }
  await saveImport(users);
  console.log(`\nCopied ${users.length} users.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
