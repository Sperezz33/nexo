import type { Heroe } from "./tipos";

export const MAXIMO_INTEGRANTES = 4;

// Devuelve un equipo NUEVO con el héroe añadido. Nunca modifica `equipo`:
// React compara referencias, y si mutáramos el array no volvería a renderizar.
// Si el héroe ya está o el equipo está lleno, devuelve el mismo equipo sin cambios.
export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  const yaEsta = equipo.some(integrante => integrante.id === heroe.id);
  if (yaEsta || equipo.length >= MAXIMO_INTEGRANTES) return equipo;
  return [...equipo, heroe];
}

// Retira sin mutar: filter siempre crea un array nuevo.
export function retirar(equipo: Heroe[], id: number): Heroe[] {
  return equipo.filter(integrante => integrante.id !== id);
}

// Rest: recoge cualquier cantidad de argumentos en el array `costes`.
// sumarCreditos(20, 30, 40) → 90; sumarCreditos() → 0.
export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
