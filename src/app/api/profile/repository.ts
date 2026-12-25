import type { Prisma } from "@prisma/client";
import prisma from "@/src/lib/prisma";

const omit = { firebaseId: true, firebaseDisabled: true, firebaseSessionsClosed: true } as const;

export function findProfile(id: string) {
  return prisma.user.findUniqueOrThrow({ where: { id }, omit });
}

export type ProfileUpdate = Pick<
  Prisma.UserUpdateInput,
  "name" | "imageUrl" | "bio" | "travelStyle" | "lastSeenWhatsNew" | "hasCompletedOnboarding" | "referralSource"
>;

/** The photo a user has now, or null. */
export async function findUserImage(id: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { id }, select: { imageUrl: true } });
  return user?.imageUrl ?? null;
}

export function updateProfile(id: string, data: ProfileUpdate) {
  return prisma.user.update({ where: { id }, data, omit });
}
