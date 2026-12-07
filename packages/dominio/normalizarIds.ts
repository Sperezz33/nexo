// Normaliza una lista de IDs de origen desconocido (por ejemplo, una selección importada).
// - Si no es un array devuelve [] en lugar de lanzar.
// - Solo conserva números enteros positivos: no convierte "2" ni true (eso cambiaría el
//   contrato: la API trabaja con number[]), y descarta 0, negativos, decimales y NaN.
// - Elimina duplicados conservando la primera aparición y el orden.
// - No modifica la entrada: filter crea un array nuevo y el Set es local.
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<number>();
  return valor.filter((id): id is number => {
    if (typeof id !== "number" || !Number.isInteger(id) || id <= 0 || vistos.has(id)) return false;
    vistos.add(id);
    return true;
  });
}
