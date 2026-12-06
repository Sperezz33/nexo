import { z } from "zod";

// Esquema del formulario de equipo. En la API integrantes es number[] (IDs de héroes).
// trim() se aplica antes de medir: «  ab  » cuenta 2 caracteres y no pasa.
export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre necesita al menos 3 caracteres.")
    .max(60, "El nombre admite como máximo 60 caracteres."),
  integrantes: z
    .array(z.number().int("Cada integrante es un ID entero.").positive("Cada integrante es un ID positivo."))
    .min(2, "Recluta al menos 2 héroes.")
    .max(4, "El equipo admite como máximo 4 héroes.")
    .refine(ids => new Set(ids).size === ids.length, "Un héroe no puede repetirse en el equipo."),
});

export type EntradaFormulario = z.input<typeof equipoSchema>;
export type DatosEquipo = z.output<typeof equipoSchema>;

// FormData entrega texto: getAll recoge todos los campos «integrantes» y Number los
// convierte (un texto como «letra» queda NaN y el esquema lo rechaza).
// Devuelve el resultado discriminado de Zod: { success: true, data } o { success: false, error }.
export function leerFormulario(form: FormData) {
  const datos = {
    nombre: String(form.get("nombre") ?? ""),
    integrantes: form.getAll("integrantes").map(valor => Number(valor)),
  };
  return equipoSchema.safeParse(datos);
}
