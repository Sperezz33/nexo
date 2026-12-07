import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const leer = (nombre: string) =>
  readFileSync(`packages/estilos/${nombre}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("tokens primitivos (paso 30)", () => {
  const css = leer("primitivos.css");

  test("solo declara :root, con 18 colores y 2 familias con respaldo", () => {
    expect(css.match(/[^{}\s][^{}]*\{/g)).toEqual([":root {"]);
    expect(css.match(/--nexo-[a-z]+-\d+: #[0-9a-f]{6};/g)).toHaveLength(18);
    expect(css.match(/--nexo-fuente-\w+: "[^"]+", system-ui, sans-serif;/g)).toHaveLength(2);
  });
});

describe("tokens semánticos (paso 31)", () => {
  const css = leer("semanticos.css");
  const primitivos = leer("primitivos.css");

  test("no escribe colores y cada var() apunta a un primitivo que existe", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i);
    for (const [, nombre] of css.matchAll(/var\((--nexo-[a-z0-9-]+)\)/g)) {
      expect(primitivos, nombre).toContain(`${nombre}:`);
    }
  });

  test("el tema de formación cambia acento, hover y foco a dorado", () => {
    const tema = css.slice(css.indexOf(".tema-formacion"));
    expect(tema).toContain("--color-acento: var(--nexo-oro-300);");
    expect(tema).toContain("--color-acento-hover: var(--nexo-oro-200);");
    expect(tema).toContain("--color-foco: var(--nexo-oro-200);");
  });
});
