// Filtros del catálogo como consulta de URL (formato application/x-www-form-urlencoded).
// URLSearchParams codifica espacios, ñ, tildes y "&": si concatenáramos texto,
// "Raíz & Bruma" partiría la consulta en dos parámetros.
export function serializarFiltros(nombre: string, rol: string): string {
  return new URLSearchParams({ nombre, rol }).toString();
}

// Inverso: lee los filtros de location.search. Un parámetro ausente es "".
export function leerFiltros(busqueda: string): { nombre: string; rol: string } {
  const parametros = new URLSearchParams(busqueda);
  return { nombre: parametros.get("nombre") ?? "", rol: parametros.get("rol") ?? "" };
}
