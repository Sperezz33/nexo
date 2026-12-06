import { test } from "node:test";
import assert from "node:assert/strict";
import { reclutar, retirar, sumarCreditos } from "../packages/dominio/reclutar.ts";
import type { Heroe } from "../packages/dominio/tipos.ts";

const heroe = (id: number): Heroe => ({ id, nombre: `H${id}`, rol: "Control", coste: 10, fuerza: 1, inteligencia: 1, velocidad: 1 });

test("reclutar no muta el equipo original", () => {
  // Object.freeze hace que cualquier push/splice accidental lance un TypeError.
  const original = Object.freeze([heroe(1)]) as Heroe[];
  const nuevo = reclutar(original, heroe(2));
  assert.equal(original.length, 1);
  assert.notEqual(nuevo, original);
  assert.deepEqual(nuevo.map(h => h.id), [1, 2]);
});

test("no admite duplicados ni un quinto integrante", () => {
  const cuatro = [1, 2, 3, 4].map(heroe);
  assert.equal(reclutar(cuatro, heroe(5)).length, 4);
  assert.equal(reclutar([heroe(1)], heroe(1)).length, 1);
});

test("retirar crea un array nuevo y rest suma cualquier cantidad", () => {
  const original = Object.freeze([heroe(1), heroe(2)]) as Heroe[];
  assert.deepEqual(retirar(original, 1).map(h => h.id), [2]);
  assert.equal(sumarCreditos(20, 30, 40), 90);
  assert.equal(sumarCreditos(), 0);
});
