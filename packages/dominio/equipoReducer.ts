// Autocontenido (sin imports) para poder comprobarlo solo en la plataforma.
const MAXIMO_INTEGRANTES = 4;

export type Accion = { tipo: "añadir"; id: number } | { tipo: "retirar"; id: number } | { tipo: "vaciar" };

// Reducer puro: recibe el estado actual y una acción, y devuelve el estado siguiente
// sin modificar el anterior. El estado son solo IDs; los datos de cada héroe vienen
// del catálogo remoto, así no guardamos una segunda copia que pueda desincronizarse.
export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.includes(accion.id) || estado.length >= MAXIMO_INTEGRANTES) return estado;
      return [...estado, accion.id];
    case "retirar":
      return estado.filter(id => id !== accion.id);
    case "vaciar":
      return [];
  }
}
