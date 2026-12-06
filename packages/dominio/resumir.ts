import type { Heroe } from "./tipos";

// Media de las tres estadísticas de un héroe, sin redondear.
const media = ({ fuerza, inteligencia, velocidad }: Heroe): number =>
  (fuerza + inteligencia + velocidad) / 3;

// Coste, potencia y roles de un equipo.
// - reduce acumula coste y la suma de medias en una sola pasada.
// - La potencia se redondea solo al final: redondear cada media antes cambiaría el total.
// - Set descarta roles repetidos.
export function resumirEquipo(equipo: Heroe[]) {
  const { coste, sumaMedias } = equipo.reduce(
    (total, heroe) => ({ coste: total.coste + heroe.coste, sumaMedias: total.sumaMedias + media(heroe) }),
    { coste: 0, sumaMedias: 0 },
  );
  const roles = [...new Set(equipo.map(heroe => heroe.rol))];
  return { coste, potencia: Math.round(sumaMedias), roles };
}

// Roles que exige la misión y el equipo todavía no cubre (some/every/find en acción).
export function rolesFaltantes(equipo: Heroe[], rolesRequeridos: string[]): string[] {
  return rolesRequeridos.filter(rol => !equipo.some(heroe => heroe.rol === rol));
}

export const cubreRoles = (equipo: Heroe[], rolesRequeridos: string[]): boolean =>
  rolesRequeridos.every(rol => equipo.some(heroe => heroe.rol === rol));

export const buscarPorId = (heroes: Heroe[], id: number): Heroe | undefined =>
  heroes.find(heroe => heroe.id === id);

// Estadísticas de una ficha como pares [etiqueta, valor], para recorrerlas con map
// en vez de escribir tres veces el mismo marcado.
export function estadisticas(heroe: Heroe): Array<[string, number]> {
  const { fuerza, inteligencia, velocidad } = heroe;
  return Object.entries({ fuerza, inteligencia, velocidad });
}
