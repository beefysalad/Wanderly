import { prismaAdapter } from "better-auth/adapters/prisma";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { isReservedEmail } from "@/src/app/api/auth/reservedEmails";
import { areAccountChangesPaused } from "@/src/app/api/admin/config/accountPause";
import { appUrl } from "@/src/lib/email/appUrl";
import { sendWelcomeEmail } from "@/src/lib/email/welcome";
import { logger } from "@/src/lib/logger";
import prisma from "@/src/lib/prisma";
import { GOOGLE_REFUSED } from "@/src/shared/googleSignIn";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/src/shared/passwordLength";
import { firebaseTrade } from "./firebase-trade/plugin";
import { hashPassword, isRightPassword } from "./passwords";
import { findUserDisabled, recordLogin } from "./repository";

export const SESSION_SECONDS = 365 * 24 * 60 * 60;
const DAY = 24 * 60 * 60;

/** Only these count as logging in. Trading an old Firebase session doesn't. */
const LOGIN_PATHS = new Set(["/sign-in/email", "/callback/:id"]);

function createAuth() {
  const branchUrl = process.env.VERCEL_BRANCH_URL;
  return betterAuth({
    appName: "Wanderly",
    baseURL: appUrl(),
    basePath: "/api/auth",
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: branchUrl && process.env.VERCEL_ENV !== "production" ? [`https://${branchUrl}`] : [],
    database: prismaAdapter(prisma, { provider: "postgresql", transaction: true }),
    telemetry: { enabled: false },
    // Ours covers every instance (see the sign-in limiters in lib/rate-limit.ts); this one counts per instance.
    rateLimit: { enabled: false },
    logger: {
      level: "warn",
      log: (level, message, ...details) => logger[level === "error" ? "error" : "warn"](message, { details }),
    },
    onAPIError: { errorURL: "/login" },
    advanced: {
      database: { generateId: false },
      ipAddress: { disableIpTracking: true },
    },
    user: {
      fields: { image: "imageUrl" },
      additionalFields: { firebaseDisabled: { type: "boolean", required: false, input: false } },
    },
    session: { expiresIn: SESSION_SECONDS, updateAge: DAY },
    account: { updateAccountOnSignIn: false },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      password: { hash: hashPassword, verify: isRightPassword },
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        prompt: "select_account",
        disableIdTokenSignIn: true,
      },
    },
    databaseHooks: {
      user: {
        create: {
          // Only Google gets here: email sign-up has its own route.
          before: async (user) => {
            if (isReservedEmail(user.email)) {
              throw new APIError("FORBIDDEN", { code: GOOGLE_REFUSED.reservedEmail, message: "Email not allowed" });
            }
            if (await areAccountChangesPaused()) {
              throw new APIError("FORBIDDEN", { code: GOOGLE_REFUSED.paused, message: "Sign-ups are paused" });
            }
          },
          after: async (user) => sendWelcomeEmail(user),
        },
      },
      account: {
        // Google's tokens are for calling Google on someone's behalf, which the app never does.
        create: {
          before: async (account) => ({
            data: { ...account, accessToken: null, refreshToken: null, idToken: null },
          }),
        },
      },
      session: {
        create: {
          before: async (session) => {
            if (await findUserDisabled(session.userId)) {
              throw new APIError("FORBIDDEN", { code: GOOGLE_REFUSED.disabled, message: "Account disabled" });
            }
            return { data: { ...session, ipAddress: null, userAgent: null } };
          },
          after: async (session, context) => {
            if (!context || !LOGIN_PATHS.has(context.path)) return;
            await recordLogin(session.userId).catch((error) => logger.error("Couldn't save a login time", error));
          },
        },
      },
    },
    plugins: [firebaseTrade(SESSION_SECONDS)],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** Made on first use, as builds run without its secret. */
export function getAuth() {
  return (auth ??= createAuth());
}
