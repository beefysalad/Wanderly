import { z } from "zod";
import { registerSchema } from "../register/schemas";

export const checkResetLinkSchema = z.object({ token: z.string().min(1).max(200) });

export const resetPasswordSchema = checkResetLinkSchema.extend({ password: registerSchema.shape.password });

export type ResetPasswordBody = z.infer<typeof resetPasswordSchema>;
