import prisma from "@/src/lib/prisma";

/** Whether any profile, expense, group or trip still shows this image. */
export async function isImageInUse(url: string): Promise<boolean> {
  const [user, expense, group, trip] = await Promise.all([
    prisma.user.findFirst({ where: { imageUrl: url }, select: { id: true } }),
    prisma.expense.findFirst({ where: { qrImage: url }, select: { id: true } }),
    prisma.group.findFirst({ where: { coverImage: url }, select: { id: true } }),
    prisma.trip.findFirst({ where: { coverImage: url }, select: { id: true } }),
  ]);
  return Boolean(user || expense || group || trip);
}

const ON_CLOUDINARY = { startsWith: "https://res.cloudinary.com/" };

/** Profile photos that are still on Cloudinary. */
export async function listCloudinaryPhotos() {
  const users = await prisma.user.findMany({
    where: { imageUrl: ON_CLOUDINARY },
    select: { id: true, firebaseId: true, imageUrl: true },
  });
  return users.map(({ id, firebaseId, imageUrl }) => ({ id, firebaseId, url: imageUrl ?? "" }));
}

/** Payment QR codes that are still on Cloudinary. */
export async function listCloudinaryQrCodes() {
  const expenses = await prisma.expense.findMany({
    where: { qrImage: ON_CLOUDINARY },
    select: { id: true, qrImage: true },
  });
  return expenses.map(({ id, qrImage }) => ({ id, url: qrImage ?? "" }));
}

/** False when the photo is no longer `from`, so a change made in the meantime is kept. */
export async function replaceUserPhoto(userId: string, from: string, to: string): Promise<boolean> {
  const { count } = await prisma.user.updateMany({ where: { id: userId, imageUrl: from }, data: { imageUrl: to } });
  return count > 0;
}

/** The same for an expense's QR code. */
export async function replaceQrCode(expenseId: string, from: string, to: string): Promise<boolean> {
  const { count } = await prisma.expense.updateMany({ where: { id: expenseId, qrImage: from }, data: { qrImage: to } });
  return count > 0;
}
