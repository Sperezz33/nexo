import { z } from "zod";
import type { Heroe, Mision } from "./tipos";

// Validación en ejecución de lo que devuelve la API. El tipo Heroe solo existe al
// compilar: si la API manda un coste como texto, TypeScript no se entera; Zod sí.
const estadistica = z.number().int().nonnegative();

export const heroeSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  rol: z.string().min(1),
  coste: z.number().nonnegative(),
  fuerza: estadistica,
  inteligencia: estadistica,
  velocidad: estadistica,
  arte: z
    .object({
      retrato: z.string(),
      columna: z.number().int().nonnegative(),
      fila: z.number().int().nonnegative(),
      columnas: z.number().int().positive(),
      filas: z.number().int().positive(),
    })
    .optional(),
}) satisfies z.ZodType<Heroe>;

export const misionSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string(),
  presupuesto: z.number().nonnegative(),
  objetivo: z.number().nonnegative(),
  rolesRequeridos: z.array(z.string()),
  lugarId: z.number().int().positive().optional(),
}) satisfies z.ZodType<Mision>;

// Respuesta paginada de /lugares: solo usamos id y nombre.
export const lugaresSchema = z.object({
  results: z.array(z.object({ id: z.number().int().positive(), nombre: z.string() })),
});

// misiones es opcional para que un catálogo solo de héroes siga siendo válido.
export const catalogoSchema = z.object({
  heroes: z.array(heroeSchema),
  misiones: z.array(misionSchema).optional().default([]),
});

export type Catalogo = { heroes: Heroe[]; misiones: Mision[] };

// Devuelve el catálogo validado o lanza un Error con la primera ruta inválida,
// por ejemplo «heroes.0.coste: Invalid input: expected number, received string».
export function validarCatalogo(datos: unknown): Catalogo {
  const resultado = catalogoSchema.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    const ruta = problema.path.map(String).join(".");
    throw new Error(`Catálogo inválido: ${ruta}: ${problema.message}`);
  }
  return resultado.data;
}
