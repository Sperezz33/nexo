export type Evidencia = { paso: number; ruta: string; simbolo: string; prueba: string };

const PASOS = 29;

// Paso 29: comprueba la estructura del índice de evidencias. Que una ruta esté escrita no
// demuestra que el archivo exista ni que la prueba haya pasado.
export function revisarEntrega(evidencias: Evidencia[]): { lista: boolean; faltantes: number[] } {
  const completo = (e: Evidencia) => [e.ruta, e.simbolo, e.prueba].every(campo => campo.trim() !== "");

  // Se recorren los pasos en orden, así los faltantes salen ordenados y los números
  // fuera de 1–29 se ignoran. Dos evidencias del mismo paso lo dejan pendiente.
  const faltantes: number[] = [];
  for (let paso = 1; paso <= PASOS; paso++) {
    const delPaso = evidencias.filter(e => e.paso === paso);
    if (delPaso.length !== 1 || !completo(delPaso[0])) faltantes.push(paso);
  }

  return { lista: faltantes.length === 0, faltantes };
}
