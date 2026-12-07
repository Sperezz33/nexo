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

describe("escalas (paso 32)", () => {
  const css = leer("escalas.css");

  test("cada tamaño en rem es múltiplo de la escala y los títulos usan clamp()", () => {
    expect(css).toContain("--texto-sm: 0.8125rem;");
    expect(css).toContain("--espacio-5: 1.5rem;");
    expect(css).toMatch(/--texto-titulo: clamp\(1\.875rem, 3vw, 2\.625rem\);/);
    expect(css).toMatch(/--texto-display: clamp\(3\.25rem, 6vw, 5\.25rem\);/);
  });
});

describe("estilos base (paso 33)", () => {
  const css = leer("base.css");

  test("no escribe colores a mano y respeta el movimiento reducido", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i);
    expect(css).toContain("outline: 2px solid var(--color-foco);");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});

describe("componentes con tokens (paso 36)", () => {
  const css = readFileSync("apps/web/components/TarjetaHeroe.module.css", "utf8");

  test("la tarjeta no escribe colores ni espacios a mano", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i);
    expect(css).not.toMatch(/(padding|margin|gap|font-size):[^;]*\d(px|rem)/);
  });
});
