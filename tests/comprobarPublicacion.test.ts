import { afterEach, describe, expect, test, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

// Respuestas simuladas por URL: un número es el status y "red" es un fallo de red.
function simular(respuestas: Record<string, number | "red">) {
  const falso = vi.fn(async (url: string) => {
    const r = respuestas[url];
    if (r === undefined || r === "red") throw new TypeError("fetch failed");
    return new Response(null, { status: r });
  });
  vi.stubGlobal("fetch", falso);
  return falso;
}

const FRONT = "https://nexo.example";
const API = "https://api.example/api/nexo/v2";

describe("comprobarPublicacion (paso 28)", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("200 y 200 queda lista", async () => {
    simular({ [`${FRONT}/catalogo`]: 200, [`${API}/salud`]: 200 });
    expect(await comprobarPublicacion(FRONT, API)).toEqual({
      lista: true,
      frontend: 200,
      api: 200,
    });
  });

  test("quita las barras finales antes de consultar", async () => {
    const falso = simular({ [`${FRONT}/catalogo`]: 200, [`${API}/salud`]: 200 });
    await comprobarPublicacion(`${FRONT}///`, `${API}/`);
    expect(falso.mock.calls.map(([url]) => url)).toEqual([`${FRONT}/catalogo`, `${API}/salud`]);
  });

  test("conserva el status cuando no es 200", async () => {
    simular({ [`${FRONT}/catalogo`]: 200, [`${API}/salud`]: 503 });
    expect(await comprobarPublicacion(FRONT, API)).toEqual({
      lista: false,
      frontend: 200,
      api: 503,
    });
  });

  test("un error de red es null y la otra petición se comprueba igual", async () => {
    simular({ [`${FRONT}/catalogo`]: "red", [`${API}/salud`]: 200 });
    expect(await comprobarPublicacion(FRONT, API)).toEqual({
      lista: false,
      frontend: null,
      api: 200,
    });
  });
});
