import { signal, computed } from "@preact/signals-core";

// Presupuesto reactivo con signals. `costes` es el único estado; `disponible` se deriva
// con computed y se recalcula solo cuando costes cambia: no hay que sincronizar otro
// estado con useEffect. Cada llamada crea un presupuesto independiente.
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(() => limite - costes.value.reduce((total, coste) => total + coste, 0));

  // Siempre se asigna un array nuevo: el signal notifica por cambio de referencia y el
  // array anterior queda intacto para quien lo haya leído.
  const añadir = (coste: number) => {
    costes.value = [...costes.value, coste];
  };
  const retirar = (indice: number) => {
    costes.value = costes.value.filter((_, i) => i !== indice);
  };

  return { costes, disponible, añadir, retirar };
}
