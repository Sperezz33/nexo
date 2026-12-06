type MisionParcial = { nombre?: string | null; presupuesto?: number | null };

// Etiqueta visible de una misión con valores por defecto.
// - `mision ?? {}` evita desestructurar undefined cuando no hay misión.
// - `??` solo reemplaza null o undefined. Con `||`, un presupuesto 0 o un nombre ""
//   se convertirían en 100 y «Sin misión», porque 0 y "" son falsy.
export function etiquetaMision(mision?: MisionParcial) {
  const { nombre, presupuesto } = mision ?? {};
  return { nombre: nombre ?? "Sin misión", presupuesto: presupuesto ?? 100 };
}

// Optional chaining: lee el primer rol requerido sin fallar si la lista no existe.
export const primerRol = (mision?: { rolesRequeridos?: string[] }): string =>
  mision?.rolesRequeridos?.[0] ?? "Sin requisitos";
