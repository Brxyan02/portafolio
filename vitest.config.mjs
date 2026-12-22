import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["tests/unitarios/**/*.test.ts"] },
});
