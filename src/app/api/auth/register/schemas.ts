import { z } from "zod";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/src/shared/passwordLength";
import { turnstileTokenSchema } from "@/src/lib/turnstile-token";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, "Password must be at least 8 characters")
    .max(MAX_PASSWORD_LENGTH, "Password is too long"),
  turnstileToken: turnstileTokenSchema,
});

export type RegisterBody = z.infer<typeof registerSchema>;
