import prisma from "@/src/lib/prisma";

export interface ProfileMetadataUpdate {
  bio?: string | null;
  travelStyle?: string | null;
  lastSeenWhatsNew?: string | null;
  hasCompletedOnboarding?: boolean;
  referralSource?: string | null;
}

/** The photo a user has now, or null. */
export async function findUserImage(firebaseId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { firebaseId }, select: { imageUrl: true } });
  return user?.imageUrl ?? null;
}

export function updateUserMetadataByFirebaseId(
  firebaseId: string,
  data: ProfileMetadataUpdate,
) {
  return prisma.user.update({
    where: { firebaseId },
    data,
  });
}
