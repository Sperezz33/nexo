// Estado de una carga remota como unión discriminada: el campo `estado` decide qué
// otros campos existen. TypeScript no deja leer `datos` sin comprobar antes que
// estado === "listo", así que no hay forma de pintar datos que todavía no llegaron.
export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; datos: T };

// Type guard: después de llamarla, TypeScript sabe que `valor` es un objeto indexable.
export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

// Genéricos: funciona igual para EstadoCarga<Heroe[]> que para EstadoCarga<Mision>.
export const cargando = <T,>(): EstadoCarga<T> => ({ estado: "cargando" });
export const conError = <T,>(mensaje: string): EstadoCarga<T> => ({ estado: "error", mensaje });
export const listo = <T,>(datos: T): EstadoCarga<T> => ({ estado: "listo", datos });
