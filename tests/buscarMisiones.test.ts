import { describe, expect, test } from "vitest";
import { buscarMisiones } from "../packages/dominio/buscarMisiones";
import type { Mision } from "../packages/dominio/tipos";

const misiones: Mision[] = [
  { id: 1, nombre: "Rescate del puerto", presupuesto: 100, objetivo: 50, rolesRequeridos: ["Soporte"] },
  { id: 2, nombre: "Defensa del norte", presupuesto: 200, objetivo: 80, rolesRequeridos: ["Vanguardia"] },
];

describe("buscarMisiones", () => {
  test("encuentra coincidencias parciales con distintas mayúsculas", () => {
    expect(buscarMisiones(misiones, "PUERTO").map(m => m.id)).toEqual([1]);
  });

  test("ignora espacios en los extremos", () => {
    expect(buscarMisiones(misiones, "  norte  ").map(m => m.id)).toEqual([2]);
  });

  test("búsqueda vacía devuelve una copia; sin coincidencias devuelve []", () => {
    const todas = buscarMisiones(misiones, "   ");
    expect(todas).toEqual(misiones);
    expect(todas).not.toBe(misiones);
    expect(buscarMisiones(misiones, "volcán")).toEqual([]);
  });
});
