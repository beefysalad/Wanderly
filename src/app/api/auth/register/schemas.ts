import { z } from "zod";
import { turnstileTokenSchema } from "@/src/lib/turnstile-token";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(4096, "Password is too long"),
  turnstileToken: turnstileTokenSchema,
});

export type RegisterBody = z.infer<typeof registerSchema>;
