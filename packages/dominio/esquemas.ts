import { z } from "zod";
import type { Heroe } from "./tipos";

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

export const catalogoSchema = z.object({ heroes: z.array(heroeSchema) });

// Devuelve los héroes validados o lanza un Error con la primera ruta inválida,
// por ejemplo «heroes.0.coste: Invalid input: expected number, received string».
export function validarCatalogo(datos: unknown): Heroe[] {
  const resultado = catalogoSchema.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    const ruta = problema.path.map(String).join(".");
    throw new Error(`Catálogo inválido: ${ruta}: ${problema.message}`);
  }
  return resultado.data.heroes;
}
