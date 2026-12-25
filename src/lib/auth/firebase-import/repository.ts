import prisma from "@/src/lib/prisma";
import type { ImportedUser } from "./plan";

export function listUserRows() {
  return prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      firebaseId: true,
      accounts: { select: { providerId: true, accountId: true, password: true } },
    },
  });
}

/**
 * Replaces everyone's copied sign-in details in one go, so a failure changes nothing.
 * Refuses once anyone has signed in through the new system: from then on ours are the newer ones.
 */
export function saveImport(users: ImportedUser[]) {
  return prisma.$transaction(
    async (tx) => {
      if ((await tx.session.count()) > 0) {
        throw new Error("People already sign in through the new system, so importing could undo their changes");
      }
      await tx.account.deleteMany({ where: { userId: { in: users.map(({ userId }) => userId) } } });
      await tx.account.createMany({
        data: users.flatMap(({ userId, methods }) => methods.map((method) => ({ ...method, userId }))),
      });
      for (const { userId, emailVerified, disabled, lastLoginAt } of users) {
        await tx.user.update({
          where: { id: userId },
          data: { emailVerified, firebaseDisabled: disabled, lastLoginAt },
        });
      }
    },
    { timeout: 30_000 },
  );
}
