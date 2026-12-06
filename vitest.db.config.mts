import { defineConfig } from "vitest/config";

// Database tests: migrations + RLS in an in-memory Postgres (PGlite). Run with `npm run db:test`.
export default defineConfig({
  test: {
    include: ["db/tests/**/*.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
