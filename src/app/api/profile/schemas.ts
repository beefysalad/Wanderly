import { imageUrlSchema } from "@/src/lib/utils/imageUrl";
import { MAX_PASSWORD_LENGTH } from "@/src/shared/passwordLength";
import { z } from "zod";

/** Every field is optional and unknown ones are ignored; `null` clears a nullable field. */
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1, "Name cannot be empty").max(200).optional(),
    photoURL: imageUrlSchema.optional(),
    bio: z.string().max(2000).nullish(),
    travelStyle: z.string().max(200).nullish(),
    lastSeenWhatsNew: z.string().nullish(),
    hasCompletedOnboarding: z.boolean().optional(),
    referralSource: z.string().max(200).nullish(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one profile field must be provided",
  });

export type UpdateProfileBody = z.infer<typeof updateProfileSchema>;

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(MAX_PASSWORD_LENGTH),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(MAX_PASSWORD_LENGTH),
});

export type UpdatePasswordBody = z.infer<typeof updatePasswordSchema>;
