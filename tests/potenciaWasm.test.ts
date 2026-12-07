import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { mediaJS, potenciaEquipo, type Media } from "../labs/vite/src/potenciaWasm";
import type { Heroe } from "../packages/dominio/tipos";

const binario = readFileSync(new URL("../labs/vite/public/potencia.wasm", import.meta.url));

const heroe = (fuerza: number, inteligencia: number, velocidad: number): Heroe => ({
  id: fuerza,
  nombre: "H",
  rol: "Control",
  coste: 10,
  fuerza,
  inteligencia,
  velocidad,
});

describe("potencia.wasm (paso 24)", () => {
  test("exporta media y coincide con JavaScript sin redondear", async () => {
    const { instance } = await WebAssembly.instantiate(binario);
    const media = instance.exports.media as Media;
    for (const [a, b, c] of [
      [60, 61, 61],
      [0, 0, 0],
      [10.5, 20.25, 30.75],
      [90, 30, 60],
    ]) {
      expect(media(a, b, c)).toBeCloseTo(mediaJS(a, b, c), 12);
    }
    // Se redondea al final: 60.4 + 60.4 = 120.8 → 121. Redondeando cada media antes daría 60 + 60 = 120.
    const equipo = [heroe(60, 61, 60.2), heroe(60, 61, 60.2)];
    expect(potenciaEquipo(equipo, media)).toBe(121);
    expect(potenciaEquipo(equipo, mediaJS)).toBe(121);
  });
});
