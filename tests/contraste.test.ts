import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

// Los colores se leen de los CSS: si cambia un token, la prueba revisa el color nuevo.
const css = (nombre: string) => readFileSync(`packages/estilos/${nombre}.css`, "utf8");
const primitivos = css("primitivos");
const semanticos = css("semanticos");

function color(token: string, tema: "campaña" | "formacion" = "campaña"): string {
  const desde = tema === "formacion" ? semanticos.indexOf(".tema-formacion") : 0;
  const primitivo = new RegExp(`--${token}: var[(](--nexo-[a-z0-9-]+)[)]`).exec(semanticos.slice(desde))![1];
  return new RegExp(`${primitivo}: (#[0-9a-f]{6})`).exec(primitivos)![1];
}

describe("contraste WCAG (paso 34)", () => {
  test("negro y blanco dan 21 en cualquier orden", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(contraste("#c9ee85", "#0c181a")).toBe(13.82);
  });

  test("distingue texto normal y grande, y rechaza colores inválidos", () => {
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
    expect(() => luminancia("rojo")).toThrow("inválido");
    expect(() => contraste("#fff", "#000000")).toThrow("inválido");
  });

  test.each(["color-texto", "color-texto-suave", "color-texto-tenue"])(
    "%s se lee sobre la superficie",
    token => expect(cumpleAA(color(token), color("color-superficie"))).toBe(true),
  );

  test.each(["campaña", "formacion"] as const)("el acento de %s cumple AA", tema => {
    expect(cumpleAA(color("color-acento", tema), color("color-fondo"))).toBe(true);
    expect(cumpleAA(color("color-sobre-acento"), color("color-acento", tema))).toBe(true);
  });

  test("el borde decorativo no llega a 3:1 y el borde fuerte sí", () => {
    expect(contraste(color("color-borde"), color("color-fondo"))).toBe(1.71);
    expect(contraste(color("color-borde-fuerte"), color("color-fondo"))).toBeGreaterThanOrEqual(3);
  });
});
