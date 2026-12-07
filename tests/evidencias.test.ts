import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

function leerEvidencias(texto: string): Evidencia[] {
  return texto
    .split(/^## Paso /m)
    .slice(1)
    .map(seccion => {
      const campo = (nombre: string) =>
        new RegExp(`^- ${nombre}: (.*)$`, "m").exec(seccion)?.[1].replace(/`/g, "") ?? "";
      return {
        paso: parseInt(seccion, 10),
        ruta: campo("Archivo"),
        simbolo: campo("Símbolo"),
        prueba: campo("Prueba"),
      };
    });
}

describe("docs/evidencias.md", () => {
  const evidencias = leerEvidencias(readFileSync("docs/evidencias.md", "utf8"));

  test("tiene las 29 evidencias completas", () => {
    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });
  });

  test("cada archivo citado existe y contiene su símbolo", () => {
    for (const { ruta, simbolo } of evidencias) {
      expect(existsSync(ruta), ruta).toBe(true);
      // La evidencia del paso 1 es un documento: su símbolo es el título de una práctica.
      if (!ruta.endsWith(".md")) expect(readFileSync(ruta, "utf8"), ruta).toContain(simbolo);
    }
  });
});
