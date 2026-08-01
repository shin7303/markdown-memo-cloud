import path from "node:path";
import { defineConfig } from "vitest/config";

const testFiles = process.env.DATABASE_URL
  ? ["tests/**/*.test.{ts,tsx}"]
  : ["tests/unit/**/*.test.{ts,tsx}"];

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup/vitest.ts"],
    include: testFiles,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["lib/**/*.ts", "hooks/**/*.ts"],
    },
  },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
