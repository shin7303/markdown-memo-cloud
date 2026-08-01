import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { db } from "@/db/client";
import { accounts, rateLimits, sessions, users, verifications } from "@/db/schema";
import { getBaseUrl } from "./base-url";

const registrationDisabled = process.env.REGISTRATION_ENABLED === "false";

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
  secret: process.env.BETTER_AUTH_SECRET ?? "local-build-placeholder-never-use-in-production",
  baseURL: getBaseUrl(),
  trustedOrigins: [getBaseUrl()],
  emailAndPassword: { enabled: true, minPasswordLength: 12, maxPasswordLength: 128 },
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
  disabledPaths: registrationDisabled ? ["/sign-up/email"] : [],
  advanced: { cookiePrefix: "mmc", useSecureCookies: process.env.APP_ENV === "production" },
});
