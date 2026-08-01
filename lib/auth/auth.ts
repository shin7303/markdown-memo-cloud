import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { db } from "@/db/client";
import { accounts, rateLimits, sessions, users, verifications } from "@/db/schema";
import { getBaseUrl } from "./base-url";

const registrationDisabled = process.env.REGISTRATION_ENABLED === "false";
const secret = process.env.BETTER_AUTH_SECRET;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (process.env.APP_ENV === "production" && (!secret || secret.length < 32))
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters in production.");

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
      rateLimit: rateLimits,
    },
  }),
  secret: secret ?? "local-build-placeholder-never-use-in-production",
  baseURL: getBaseUrl(),
  trustedOrigins: [getBaseUrl()],
  user: { deleteUser: { enabled: true } },
  emailAndPassword: { enabled: true, minPasswordLength: 12, maxPasswordLength: 128 },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            disableSignUp: registrationDisabled,
          },
        }
      : {},
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 600, max: 3 },
      "/change-password": { window: 600, max: 5 },
      "/delete-user": { window: 600, max: 3 },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const name = user.name.trim();
          if (name.length < 1 || name.length > 50 || user.email.length > 254)
            throw APIError.from("BAD_REQUEST", {
              code: "INVALID_USER_PROFILE",
              message: "Invalid user profile.",
            });
          return { data: { ...user, name, email: user.email.toLowerCase() } };
        },
      },
      update: {
        before: async (user) => {
          if (user.name === undefined) return;
          const name = user.name.trim();
          if (name.length < 1 || name.length > 50)
            throw APIError.from("BAD_REQUEST", {
              code: "INVALID_USER_PROFILE",
              message: "Invalid user profile.",
            });
          return { data: { ...user, name } };
        },
      },
    },
  },
  disabledPaths: registrationDisabled ? ["/sign-up/email"] : [],
  advanced: { cookiePrefix: "mmc", useSecureCookies: process.env.APP_ENV === "production" },
});
