import { z } from "zod";
import { heroeSchema, validarCatalogo, type Catalogo } from "../../../packages/dominio/esquemas";
import type { Heroe } from "../../../packages/dominio/tipos";
import { cargarCatalogoServidor } from "./catalogoServidor";
import { API_NEXO } from "./config";
import { obtenerHeroe, obtenerHeroes } from "./servicios";

// Los servicios devuelven JSON desconocido; aquí se valida con Zod antes de dibujarlo.
// Si la forma no coincide se lanza Error("Respuesta inválida") sin status.
function validar<T>(esquema: z.ZodType<T>, datos: unknown): T {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new Error("Respuesta inválida");
  return resultado.data;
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

// Lugares del catálogo para el formulario de nueva misión.
export async function lugaresValidados() {
  return validar(lugaresSchema, await cargarCatalogoServidor(API_NEXO)).lugares;
}

export async function catalogoValidado(): Promise<Catalogo> {
  return validarCatalogo(await cargarCatalogoServidor(API_NEXO));
}

// Recorre la API paginada: pide la primera página, calcula cuántas faltan con count
// y pide el resto en paralelo. El resultado conserva el orden de las páginas.
export async function todosLosHeroes(): Promise<Heroe[]> {
  const primera = validar(paginaSchema, await obtenerHeroes(1));
  const porPagina = primera.results.length || 1;
  const paginas = Math.ceil(primera.count / porPagina);
  const resto = await Promise.all(
    Array.from({ length: paginas - 1 }, (_, i) => obtenerHeroes(i + 2).then(d => validar(paginaSchema, d))),
  );
  return [primera, ...resto].flatMap(pagina => pagina.results);
}

export async function heroeValidado(id: number): Promise<Heroe> {
  return validar(heroeSchema, await obtenerHeroe(id));
}
