import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve("src") } },
  test: { include: ["tests/don-vi/**/*.test.ts"], env: { PGLITE_DIR: "memory://", DATABASE_URL: "" }, testTimeout: 30000, hookTimeout: 60000 },
});
