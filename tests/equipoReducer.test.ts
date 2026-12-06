import { expect, test } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";

test("añade y retira IDs sin mutar el estado", () => {
  const estado = Object.freeze([1, 2]) as number[];
  expect(equipoReducer(estado, { tipo: "añadir", id: 3 })).toEqual([1, 2, 3]);
  expect(equipoReducer(estado, { tipo: "retirar", id: 1 })).toEqual([2]);
  expect(estado).toEqual([1, 2]);
});

test("rechaza duplicados y un quinto ID; vaciar devuelve []", () => {
  expect(equipoReducer([1, 2], { tipo: "añadir", id: 2 })).toEqual([1, 2]);
  expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([1, 2, 3, 4]);
  expect(equipoReducer([1, 2], { tipo: "vaciar" })).toEqual([]);
});
