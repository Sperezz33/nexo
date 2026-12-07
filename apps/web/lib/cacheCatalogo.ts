// Caché en memoria para datos PÚBLICOS (el catálogo). No sirve para datos privados:
// en el servidor la comparten todas las sesiones. Sin imports: el taller la comprueba aislada.
export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let actual: Promise<T> | null = null;
  // Cada carga recuerda su generación: si se invalidó mientras estaba pendiente, su
  // resultado (o su error) ya no toca la caché nueva.
  let generacion = 0;

  function obtener(): Promise<T> {
    // Reutiliza tanto el resultado exitoso como la petición pendiente: dos lecturas
    // simultáneas hacen una sola carga.
    if (actual) return actual;
    const mia = ++generacion;
    let promesa: Promise<T>;
    try {
      promesa = cargar();
    } catch (error) {
      promesa = Promise.reject(error);
    }
    // Un fallo no se guarda: la siguiente llamada vuelve a intentar.
    actual = promesa.catch(error => {
      if (generacion === mia) actual = null;
      throw error;
    });
    return actual;
  }

  function invalidar(): void {
    actual = null;
    generacion++;
  }

  return { obtener, invalidar };
}
