import prisma from "@/src/lib/prisma";

export interface ProfileMetadataUpdate {
  bio?: string | null;
  travelStyle?: string | null;
  lastSeenWhatsNew?: string | null;
  hasCompletedOnboarding?: boolean;
  referralSource?: string | null;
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
