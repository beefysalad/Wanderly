import prisma from "@/src/lib/prisma";

export async function findUserDisabled(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { firebaseDisabled: true } });
  return user?.firebaseDisabled ?? true;
}

export async function recordLogin(userId: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
}
