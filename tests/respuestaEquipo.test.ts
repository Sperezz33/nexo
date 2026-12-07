import { describe, expect, test } from "vitest";
import { esEquipo, interpretarEquipo } from "../apps/web/lib/respuestaEquipo";

const valido = {
  id: 83,
  usuarioId: 8,
  nombre: "Guardia",
  integrantes: [2, 4],
  coste: 70,
  potencia: 150,
  roles: ["Control"],
};

describe("interpretarEquipo (paso 21)", () => {
  test("conserva un equipo válido", () => {
    expect(esEquipo(valido)).toBe(true);
    expect(interpretarEquipo(valido)).toEqual({ ok: true, equipo: valido });
  });

  test.each([
    ["null", null],
    ["objeto vacío", {}],
    ["id como texto", { ...valido, id: "83" }],
    ["id cero", { ...valido, id: 0 }],
    ["integrante como texto", { ...valido, integrantes: ["2"] }],
    ["coste NaN", { ...valido, coste: Number.NaN }],
    ["potencia negativa", { ...valido, potencia: -1 }],
    ["rol numérico", { ...valido, roles: [7] }],
  ])("rechaza %s", (_caso, dato) => {
    expect(interpretarEquipo(dato)).toEqual({ ok: false, error: "Respuesta inválida" });
  });
});
