import type { Mision } from "./tipos";

// Búsqueda parcial por nombre, sin distinguir mayúsculas e ignorando espacios
// en los extremos. Con texto vacío devuelve una copia de todas las misiones.
export const buscarMisiones = (misiones: Mision[], texto: string): Mision[] => {
  const busqueda = texto.trim().toLowerCase();
  return misiones.filter(mision => mision.nombre.toLowerCase().includes(busqueda));
};
