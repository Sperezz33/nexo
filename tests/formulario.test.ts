import { describe, expect, test } from "vitest";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario";

describe("leerFormulario (paso 20)", () => {
  test("recorta el nombre y convierte los IDs de FormData a números", () => {
    const form = new FormData();
    form.set("nombre", "  Equipo norte  ");
    form.append("integrantes", "2");
    form.append("integrantes", "9");
    const resultado = leerFormulario(form);
    expect(resultado.success).toBe(true);
    expect(resultado.data).toEqual({ nombre: "Equipo norte", integrantes: [2, 9] });
  });

  test("rechaza un ID que no es número", () => {
    const form = new FormData();
    form.set("nombre", "Alba");
    form.append("integrantes", "1");
    form.append("integrantes", "letra");
    expect(leerFormulario(form).success).toBe(false);
  });

  test.each([
    ["nombre corto", { nombre: "ab", integrantes: [1, 2] }],
    ["nombre largo", { nombre: "x".repeat(61), integrantes: [1, 2] }],
    ["un integrante", { nombre: "Alba", integrantes: [1] }],
    ["cinco integrantes", { nombre: "Alba", integrantes: [1, 2, 3, 4, 5] }],
    ["IDs repetidos", { nombre: "Alba", integrantes: [1, 1] }],
    ["ID cero", { nombre: "Alba", integrantes: [0, 2] }],
    ["ID decimal", { nombre: "Alba", integrantes: [1.5, 2] }],
  ])("rechaza %s", (_caso, datos) => {
    expect(equipoSchema.safeParse(datos).success).toBe(false);
  });
});
