// Validación en tiempo de ejecución de la respuesta de /equipos. Los tipos de
// TypeScript desaparecen al compilar: si la API manda id="83" nada lo detiene,
// salvo este type guard. Sin imports: el taller lo comprueba aislado.
export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

const enteroPositivo = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;
const noNegativoFinito = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

// Type guard: si devuelve true, TypeScript estrecha `valor` a Equipo sin usar `as`.
export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    enteroPositivo(v.id) &&
    enteroPositivo(v.usuarioId) &&
    typeof v.nombre === "string" &&
    Array.isArray(v.integrantes) &&
    v.integrantes.every(enteroPositivo) &&
    noNegativoFinito(v.coste) &&
    noNegativoFinito(v.potencia) &&
    Array.isArray(v.roles) &&
    v.roles.every(rol => typeof rol === "string")
  );
}

// Resultado discriminado: quien lo usa comprueba `ok` y solo entonces lee `equipo`.
export function interpretarEquipo(
  valor: unknown,
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  return esEquipo(valor) ? { ok: true, equipo: valor } : { ok: false, error: "Respuesta inválida" };
}
