import { describe, expect, test } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds (paso 26)", () => {
  test("no convierte textos ni booleanos y descarta 0, negativos, decimales y NaN", () => {
    const entrada = Object.freeze([2, "2", 0, -3, 1.5, true, Number.NaN, 2, 9]);
    expect(normalizarIds(entrada)).toEqual([2, 9]);
    expect(entrada).toHaveLength(9);
  });

  test("devuelve [] si no es un array", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({})).toEqual([]);
    expect(normalizarIds("1,2")).toEqual([]);
  });

  test("elimina duplicados conservando el orden", () => {
    expect(normalizarIds([7, 3, 7, 4])).toEqual([7, 3, 4]);
  });

  test("la propuesta de IA no cumple el contrato", () => {
    const propuesta = (valor: unknown[]) => valor.map(Number).filter(Boolean);
    expect(propuesta([2, "2", 0, -3, 1.5, true, Number.NaN, 2, 9])).not.toEqual([2, 9]);
  });
});
