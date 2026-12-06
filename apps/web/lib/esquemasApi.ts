import { z } from "zod";

// Formas de las respuestas privadas de la API v2. Se validan antes de dibujarlas:
// si no coinciden se lanza Error("Respuesta inválida") en lugar de mostrar datos rotos.
export const equipoApiSchema = z.object({
  id: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
  nombre: z.string(),
  integrantes: z.array(z.number().int().positive()),
  coste: z.number(),
  potencia: z.number(),
  roles: z.array(z.string()),
});
export type Equipo = z.infer<typeof equipoApiSchema>;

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
