import type { Heroe } from "./tipos";

// Función flecha: no tiene `this` propio y se lee como una expresión. El callback
// anónimo que recibe filter también es una flecha y usa `buscado` por cierre léxico:
// lo "recuerda" del ámbito donde se creó, sin pasarlo como parámetro.
export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const buscado = texto.trim().toLocaleLowerCase();
  if (buscado === "") return heroes;
  return heroes.filter(heroe => heroe.nombre.toLocaleLowerCase().includes(buscado));
};
