import { test } from "node:test";
import assert from "node:assert/strict";
import { equipoReducer } from "../packages/dominio/equipoReducer.ts";

test("añade y retira IDs sin mutar el estado", () => {
  const estado = Object.freeze([1, 2]) as number[];
  assert.deepEqual(equipoReducer(estado, { tipo: "añadir", id: 3 }), [1, 2, 3]);
  assert.deepEqual(equipoReducer(estado, { tipo: "retirar", id: 1 }), [2]);
  assert.deepEqual(estado, [1, 2]);
});

test("rechaza duplicados y un quinto ID; vaciar devuelve []", () => {
  assert.deepEqual(equipoReducer([1, 2], { tipo: "añadir", id: 2 }), [1, 2]);
  assert.deepEqual(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 }), [1, 2, 3, 4]);
  assert.deepEqual(equipoReducer([1, 2], { tipo: "vaciar" }), []);
});
