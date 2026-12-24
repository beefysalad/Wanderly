import { z } from "zod";
import { registerSchema } from "@/src/app/api/auth/register/schemas";

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type TSignInSchema = z.infer<typeof signInSchema>;

/** The register request without its bot check token, which the widget supplies. */
export const signUpSchema = registerSchema.omit({ turnstileToken: true });

export type TSignUpSchema = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = signInSchema.pick({ email: true });

export type TForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

export const newPasswordSchema = registerSchema.pick({ password: true });

export type TNewPasswordSchema = z.infer<typeof newPasswordSchema>;

/** 0–3: length, letters + numbers, then extra length or a symbol. Drives the strength meter. */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password) && /[a-zA-Z]/.test(password)) score++;
  if (password.length >= 12 || /[^a-zA-Z0-9]/.test(password)) score++;
  return score;
}
