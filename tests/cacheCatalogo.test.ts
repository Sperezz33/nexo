import { describe, expect, test } from "vitest";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

describe("crearCacheCatalogo (paso 25)", () => {
  test("dos lecturas simultáneas hacen una sola carga; invalidar recarga", async () => {
    let cargas = 0;
    const cache = crearCacheCatalogo(async () => ({ carga: ++cargas }));
    const [a, b] = await Promise.all([cache.obtener(), cache.obtener()]);
    expect(a).toEqual({ carga: 1 });
    expect(b).toBe(a);
    cache.invalidar();
    expect(await cache.obtener()).toEqual({ carga: 2 });
  });

  test("un error no queda guardado", async () => {
    let fallar = true;
    const cache = crearCacheCatalogo(async () => {
      if (fallar) {
        fallar = false;
        throw new Error("red");
      }
      return 7;
    });
    await expect(cache.obtener()).rejects.toThrow("red");
    expect(await cache.obtener()).toBe(7);
  });

  test("una carga pendiente invalidada no pisa la nueva", async () => {
    let resolverVieja: (v: string) => void = () => {};
    let llamadas = 0;
    const cache = crearCacheCatalogo(() =>
      ++llamadas === 1 ? new Promise<string>(r => (resolverVieja = r)) : Promise.resolve("nuevo"),
    );
    const vieja = cache.obtener();
    cache.invalidar();
    expect(await cache.obtener()).toBe("nuevo");
    resolverVieja("viejo");
    await vieja;
    expect(await cache.obtener()).toBe("nuevo");
  });
});
