import { describe, expect, test } from "vitest";
import { reclutar, retirar, sumarCreditos } from "../packages/dominio/reclutar";
import type { Heroe } from "../packages/dominio/tipos";

const heroe = (id: number): Heroe => ({
  id,
  nombre: `H${id}`,
  rol: "Control",
  coste: 10,
  fuerza: 1,
  inteligencia: 1,
  velocidad: 1,
});

describe("reclutar (spread)", () => {
  test("no muta el equipo original", () => {
    // Object.freeze hace que cualquier push/splice accidental lance un TypeError.
    const original = Object.freeze([heroe(1)]) as Heroe[];
    const nuevo = reclutar(original, heroe(2));
    expect(original).toHaveLength(1);
    expect(nuevo).not.toBe(original);
    expect(nuevo.map(h => h.id)).toEqual([1, 2]);
  });

  test("no admite duplicados ni un quinto integrante", () => {
    const cuatro = [1, 2, 3, 4].map(heroe);
    expect(reclutar(cuatro, heroe(5))).toHaveLength(4);
    expect(reclutar([heroe(1)], heroe(1))).toHaveLength(1);
  });
});

describe("retirar y sumarCreditos (rest)", () => {
  test("retirar crea un array nuevo y rest suma cualquier cantidad", () => {
    const original = Object.freeze([heroe(1), heroe(2)]) as Heroe[];
    expect(retirar(original, 1).map(h => h.id)).toEqual([2]);
    expect(sumarCreditos(20, 30, 40)).toBe(90);
    expect(sumarCreditos()).toBe(0);
  });
});
