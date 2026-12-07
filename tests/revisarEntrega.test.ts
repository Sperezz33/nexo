import { describe, expect, test } from "vitest";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

const evidencia = (paso: number): Evidencia => ({
  paso,
  ruta: "a.ts",
  simbolo: "a",
  prueba: "npm test",
});
const completas = () => Array.from({ length: 29 }, (_, i) => evidencia(i + 1));

describe("revisarEntrega (paso 29)", () => {
  test("las 29 completas quedan listas, en cualquier orden", () => {
    expect(revisarEntrega(completas().reverse())).toEqual({ lista: true, faltantes: [] });
  });

  test("un paso ausente aparece como faltante", () => {
    const sin19 = completas().filter(e => e.paso !== 19);
    expect(revisarEntrega(sin19)).toEqual({ lista: false, faltantes: [19] });
  });

  test("un campo con solo espacios deja el paso pendiente", () => {
    const con = completas();
    con[4] = { ...con[4], ruta: "  " };
    con[1] = { ...con[1], simbolo: "" };
    con[8] = { ...con[8], prueba: "\n\t" };
    expect(revisarEntrega(con).faltantes).toEqual([2, 5, 9]);
  });

  test("un duplicado cuenta como pendiente y los números fuera de rango se ignoran", () => {
    const con = [...completas(), evidencia(7), evidencia(0), evidencia(30)];
    expect(revisarEntrega(con)).toEqual({ lista: false, faltantes: [7] });
  });

  test("sin evidencias faltan los 29", () => {
    expect(revisarEntrega([]).faltantes).toHaveLength(29);
  });
});
