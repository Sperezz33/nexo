import { expect, test } from "vitest";

// Prueba que falla a propósito: deja una corrida roja de evidencia en GitHub Actions.
// Se revierte en el commit siguiente.
test("la CI detiene la entrega cuando una prueba falla", () => {
  expect(1 + 1).toBe(3);
});
