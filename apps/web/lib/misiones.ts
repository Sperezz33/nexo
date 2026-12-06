import { z } from "zod";
import { API_NEXO } from "./config";

const ROLES = ["Vanguardia", "Control", "Soporte"] as const;

// Formulario de nueva misión (vista de coordinación). Mismos límites que la API:
// presupuesto 1–1000, objetivo 1–400 y roles únicos de Vanguardia, Control o Soporte.
export const misionNuevaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre necesita al menos 3 caracteres.")
    .max(80, "Máximo 80 caracteres."),
  lugarId: z.number({ error: "Elige un lugar." }).int().positive("Elige un lugar."),
  presupuesto: z
    .number({ error: "Escribe un número." })
    .int("Usa un número entero.")
    .min(1, "Mínimo 1.")
    .max(1000, "Máximo 1000."),
  objetivo: z
    .number({ error: "Escribe un número." })
    .int("Usa un número entero.")
    .min(1, "Mínimo 1.")
    .max(400, "Máximo 400."),
  rolesRequeridos: z
    .array(z.enum(ROLES), { error: "Elige al menos un rol." })
    .min(1, "Elige al menos un rol.")
    .refine(roles => new Set(roles).size === roles.length, "Los roles no se repiten."),
});

export const ROLES_MISION = ROLES;
export type EntradaMision = z.input<typeof misionNuevaSchema>;
export type MisionNueva = z.output<typeof misionNuevaSchema>;

const misionCreadaSchema = z.object({ id: z.number().int().positive(), nombre: z.string() });

// POST /misiones con el token. Solo una cuenta coordinadora recibe 201; un operador
// recibe 403. Los errores HTTP llevan status y el mensaje de la API.
export async function crearMision(token: string, datos: MisionNueva) {
  const respuesta = await fetch(`${API_NEXO.replace(/\/+$/, "")}/misiones`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const cuerpo = await respuesta.json();
      if (typeof cuerpo?.error?.mensaje === "string") mensaje = cuerpo.error.mensaje;
    } catch {
      // Sin cuerpo JSON.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  const resultado = misionCreadaSchema.safeParse(await respuesta.json());
  if (!resultado.success) throw new Error("Respuesta inválida");
  return resultado.data;
}
