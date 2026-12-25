import type { Prisma } from "@prisma/client";
import prisma from "@/src/lib/prisma";

const RESET_PREFIX = "password-reset:";
const CREDENTIAL = "credential";

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
}

export function createUserWithPassword({ passwordHash, ...user }: NewUser) {
  return prisma.$transaction(async (tx) => {
    const created = await tx.user.create({ data: { ...user, imageUrl: "" } });
    await tx.account.create({
      data: { userId: created.id, providerId: CREDENTIAL, accountId: created.id, password: passwordHash },
    });
    return created;
  });
}

/** The stored hash, or null for someone who only uses Google. */
export async function findPasswordHash(userId: string): Promise<string | null> {
  const account = await prisma.account.findUnique({
    where: { providerId_accountId: { providerId: CREDENTIAL, accountId: userId } },
    select: { password: true },
  });
  return account?.password ?? null;
}

/**
 * Saves a password and ends every other way in: other sessions, unused reset links and sessions still
 * waiting to be traded from Firebase. The user's row goes first, which makes such a trade wait.
 */
async function writePassword(
  tx: Prisma.TransactionClient,
  { userId, passwordHash, keepSessionId, user }: PasswordChange & { user?: Prisma.UserUpdateInput },
) {
  await tx.user.update({ where: { id: userId }, data: { ...user, firebaseSessionsClosed: true } });
  await tx.account.upsert({
    where: { providerId_accountId: { providerId: CREDENTIAL, accountId: userId } },
    create: { userId, providerId: CREDENTIAL, accountId: userId, password: passwordHash },
    update: { password: passwordHash },
  });
  await tx.session.deleteMany({ where: { userId, ...(keepSessionId && { id: { not: keepSessionId } }) } });
  await tx.verification.deleteMany({ where: { value: userId, identifier: { startsWith: RESET_PREFIX } } });
}

interface PasswordChange {
  userId: string;
  passwordHash: string;
  keepSessionId?: string;
}

export function changePassword(change: PasswordChange) {
  return prisma.$transaction((tx) => writePassword(tx, change));
}

export async function createResetLink(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
  await prisma.verification.deleteMany({
    where: { identifier: { startsWith: RESET_PREFIX }, expiresAt: { lt: new Date() } },
  });
  await prisma.verification.create({ data: { identifier: RESET_PREFIX + tokenHash, value: userId, expiresAt } });
}

/** The account a reset link is for, or null once it is used, replaced or too old. */
export async function findResetLinkEmail(tokenHash: string): Promise<string | null> {
  const link = await prisma.verification.findFirst({
    where: { identifier: RESET_PREFIX + tokenHash, expiresAt: { gt: new Date() } },
  });
  if (!link) return null;
  const user = await prisma.user.findUnique({ where: { id: link.value }, select: { email: true } });
  return user?.email ?? null;
}

/** Spends a reset link and saves the password. False when the link no longer works. */
export function resetPassword(tokenHash: string, passwordHash: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const where = { identifier: RESET_PREFIX + tokenHash, expiresAt: { gt: new Date() } };
    const link = await tx.verification.findFirst({ where });
    // Two requests with one link: the second waits here, then finds nothing left to delete.
    if (!link || (await tx.verification.deleteMany({ where })).count === 0) return false;
    // The link reached them by email, so the address is theirs.
    await writePassword(tx, { userId: link.value, passwordHash, user: { emailVerified: true } });
    return true;
  });
}
