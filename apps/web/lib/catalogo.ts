import { z } from "zod";
import { heroeSchema, validarCatalogo, type Catalogo } from "../../../packages/dominio/esquemas";
import type { Heroe } from "../../../packages/dominio/tipos";
import { cargarCatalogoServidor } from "./catalogoServidor";
import { crearCacheCatalogo } from "./cacheCatalogo";
import { API_NEXO } from "./config";
import { obtenerHeroe, obtenerHeroes } from "./servicios";

// Los servicios devuelven JSON desconocido; aquí se valida con Zod antes de dibujarlo.
// Si la forma no coincide se lanza Error("Respuesta inválida") sin status.
function validar<T>(esquema: z.ZodType<T>, datos: unknown): T {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new Error("Respuesta inválida");
  return resultado.data;
}

// Registra cada petición a la API con su duración (visible en la terminal de next start).
async function medir<T>(nombre: string, peticion: () => Promise<T>): Promise<T> {
  const inicio = performance.now();
  try {
    return await peticion();
  } finally {
    console.info(`[nexo] ${nombre} ${Math.round(performance.now() - inicio)} ms`);
  }
}

const paginaSchema = z.object({
  count: z.number().int().nonnegative(),
  next: z.string().nullable(),
  previous: z.string().nullable(),
  results: z.array(heroeSchema),
});

const lugaresSchema = z.object({
  lugares: z.array(z.object({ id: z.number().int().positive(), nombre: z.string() })),
});

// Paso 25: el catálogo es público y cambia poco, así que el servidor lo guarda en una
// caché en memoria. Las páginas que lo usan comparten una sola petición; «Actualizar»
// la invalida. Los datos privados (equipos, sesión) nunca pasan por aquí.
const cacheCatalogo = crearCacheCatalogo(() =>
  medir("GET /catalogo", () => cargarCatalogoServidor(API_NEXO)),
);

// Lugares del catálogo para el formulario de nueva misión.
export async function lugaresValidados() {
  return validar(lugaresSchema, await cacheCatalogo.obtener()).lugares;
}

export async function catalogoValidado(): Promise<Catalogo> {
  return validarCatalogo(await cacheCatalogo.obtener());
}

// Recorre la API paginada: pide la primera página, calcula cuántas faltan con count
// y pide el resto en paralelo. El resultado conserva el orden de las páginas.
async function recorrerPaginas(): Promise<Heroe[]> {
  const primera = validar(paginaSchema, await medir("GET /heroes?pagina=1", () => obtenerHeroes(1)));
  const porPagina = primera.results.length || 1;
  const paginas = Math.ceil(primera.count / porPagina);
  const resto = await Promise.all(
    Array.from({ length: paginas - 1 }, (_, i) =>
      medir(`GET /heroes?pagina=${i + 2}`, () => obtenerHeroes(i + 2)).then(d => validar(paginaSchema, d)),
    ),
  );
  return [primera, ...resto].flatMap(pagina => pagina.results);
}

const cacheHeroes = crearCacheCatalogo(recorrerPaginas);

export function todosLosHeroes(): Promise<Heroe[]> {
  return cacheHeroes.obtener();
}

// La siguiente lectura vuelve a consultar la API.
export function invalidarCatalogo(): void {
  cacheCatalogo.invalidar();
  cacheHeroes.invalidar();
}

export async function heroeValidado(id: number): Promise<Heroe> {
  return validar(heroeSchema, await obtenerHeroe(id));
}
