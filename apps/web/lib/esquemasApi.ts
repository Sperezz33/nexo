import { z } from "zod";
import { esEquipo, type Equipo } from "./respuestaEquipo";

// Formas de las respuestas privadas de la API v2. Se validan antes de dibujarlas:
// si no coinciden se lanza Error("Respuesta inválida") en lugar de mostrar datos rotos.
// Equipo se valida con el type guard del paso 21 (respuestaEquipo.ts).
export type { Equipo } from "./respuestaEquipo";

export const asignacionSchema = z.object({
  id: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
  equipoId: z.number().int().positive(),
  misionId: z.number().int().positive(),
});
export type Asignacion = z.infer<typeof asignacionSchema>;

export function validarRespuesta<T>(esquema: z.ZodType<T>, datos: unknown): T {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new Error("Respuesta inválida");
  return resultado.data;
}

// Mensaje y status de un error lanzado por los servicios.
export function describirError(error: unknown): { mensaje: string; status?: number } {
  const status = (error as { status?: unknown })?.status;
  return {
    mensaje: error instanceof Error ? error.message : "Error desconocido",
    status: typeof status === "number" ? status : undefined,
  };
}

// Lista de equipos: cada elemento pasa por esEquipo; uno inválido invalida la lista.
export function validarEquipos(datos: unknown): Equipo[] {
  if (!Array.isArray(datos) || !datos.every(esEquipo)) throw new Error("Respuesta inválida");
  return datos;
}
