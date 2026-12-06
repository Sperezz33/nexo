// Contrato del reducer del equipo. Recibe CUALQUIER reducer y devuelve true solo si
// cumple todas las reglas; false si alguna falla o si lanza. No implementa otro reducer:
// llama siempre al parámetro, así sirve para detectar versiones con errores.
type Reductor = (estado: number[], accion: { tipo: string; id?: number }) => number[];

const iguales = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export function probarReducer(reducer: Reductor): boolean {
  try {
    // Copia congelada: si el reducer hace push/splice, lanza; y al final se compara
    // con la copia para detectar cualquier cambio del array original.
    const original = [1, 2];
    const base = Object.freeze([...original]) as number[];

    const casos: Array<[number[], { tipo: string; id?: number }, number[]]> = [
      [base, { tipo: "añadir", id: 3 }, [1, 2, 3]], // añade
      [base, { tipo: "añadir", id: 2 }, [1, 2]], // sin duplicados
      [[1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4]], // máximo cuatro
      [base, { tipo: "retirar", id: 1 }, [2]], // retira
      [base, { tipo: "retirar", id: 9 }, [1, 2]], // retirar inexistente no cambia nada
      [base, { tipo: "vaciar" }, []], // vacía
    ];

    for (const [estado, accion, esperado] of casos) {
      if (!iguales(reducer(estado, accion), esperado)) return false;
    }
    return iguales(base, original);
  } catch {
    return false;
  }
}
