import prisma from "@/src/lib/prisma";

/** Set by the migration that switched sign-in over: when that happened, in epoch seconds. */
const CUTOVER_KEY = "firebase-cutover";

export async function findCutover(): Promise<number | null> {
  const row = await prisma.appConfig.findUnique({ where: { key: CUTOVER_KEY } });
  return typeof row?.value === "number" ? row.value : null;
}

interface Trade {
  firebaseId: string;
  /** When the person signed in to Firebase, in epoch seconds. It stays the same as tokens are renewed. */
  authTime: number;
  session: { token: string; expiresAt: Date };
}

/**
 * Starts a session for a Firebase sign-in, once. Null when there is no such account, it is disabled,
 * its password changed since, or this sign-in was used before. Holding the user's row makes a password
 * change either wait and then remove this session, or finish first and refuse it.
 */
export function startSessionOnce({ firebaseId, authTime, session }: Trade) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "firebaseId" = ${firebaseId} FOR UPDATE`;
    const user = await tx.user.findUnique({ where: { firebaseId } });
    if (!user || user.firebaseDisabled || user.firebaseSessionsClosed) return null;

    const { count } = await tx.firebaseTrade.createMany({
      data: [{ userId: user.id, authTime }],
      skipDuplicates: true,
    });
    if (count === 0) return null;
    return { user, session: await tx.session.create({ data: { ...session, userId: user.id } }) };
  });
}
