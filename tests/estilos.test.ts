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
