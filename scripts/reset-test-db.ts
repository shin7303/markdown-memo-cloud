import { execFileSync } from "node:child_process";
if (process.env.APP_ENV !== "test") throw new Error("APP_ENV=test のみで実行できます。");
execFileSync("corepack", ["pnpm", "drizzle-kit", "migrate"], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL,
  },
});
