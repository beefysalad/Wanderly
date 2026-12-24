import prisma from "@/src/lib/prisma";

/** Whether any profile, expense or group still shows this image. */
export async function isImageInUse(url: string): Promise<boolean> {
  const [user, expense, group] = await Promise.all([
    prisma.user.findFirst({ where: { imageUrl: url }, select: { id: true } }),
    prisma.expense.findFirst({ where: { qrImage: url }, select: { id: true } }),
    prisma.group.findFirst({ where: { coverImage: url }, select: { id: true } }),
  ]);
  return Boolean(user || expense || group);
}
