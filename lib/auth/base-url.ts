export function getBaseUrl(): string {
  if (process.env.BETTER_AUTH_URL) return new URL(process.env.BETTER_AUTH_URL).origin;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (process.env.APP_ENV === "production")
    throw new Error("BETTER_AUTH_URL is required in production.");
  return "http://localhost:3000";
}
