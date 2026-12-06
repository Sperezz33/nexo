import { defineConfig } from "vitest/config";

// Pruebas unitarias del dominio y componentes. Las de tests/e2e son de Playwright.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**", "node_modules/**"],
  },
});
