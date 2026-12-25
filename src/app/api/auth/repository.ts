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

/** Makes password changes, resets and trades of old Firebase sessions for one person take turns. */
const lockUser = (tx: Prisma.TransactionClient, userId: string) =>
  tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

/**
 * Saves a password and ends every other way in: other sessions, unused reset links and sessions still
 * waiting to be traded from Firebase. Lock the user first.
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

/**
 * Replaces a password that was just checked. False when it, or the session asking, is gone by now: a
 * reset in between must not be undone by someone who only knew the old password.
 */
export function changePassword({
  checkedHash,
  ...change
}: Required<PasswordChange> & { checkedHash: string }): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const { userId, keepSessionId } = change;
    await lockUser(tx, userId);
    const [account, session] = await Promise.all([
      tx.account.findFirst({ where: { userId, providerId: CREDENTIAL, password: checkedHash }, select: { id: true } }),
      tx.session.findFirst({ where: { id: keepSessionId, userId }, select: { id: true } }),
    ]);
    if (!account || !session) return false;
    await writePassword(tx, change);
    return true;
  });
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
    if (!link) return false;
    // A second request, with this link or another of theirs, waits here, then finds nothing left to delete.
    await lockUser(tx, link.value);
    if ((await tx.verification.deleteMany({ where })).count === 0) return false;
    // The link reached them by email, so the address is theirs.
    await writePassword(tx, { userId: link.value, passwordHash, user: { emailVerified: true } });
    return true;
  });
}
