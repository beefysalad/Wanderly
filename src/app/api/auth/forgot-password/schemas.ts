import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().max(254, "Email is too long").email("Invalid email address"),
});

export type ForgotPasswordBody = z.infer<typeof forgotPasswordSchema>;
