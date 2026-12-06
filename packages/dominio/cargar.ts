// Petición GET que devuelve JSON. Es asíncrona: devuelve una Promise y no bloquea
// la interfaz mientras espera. Propaga `signal` a fetch para poder cancelarla.
// El genérico T solo informa a TypeScript; no valida nada en ejecución (eso lo hace Zod).
export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Error ${response.status} al cargar ${url}`);
  return (await response.json()) as T;
}

// Lanza varias peticiones independientes a la vez y espera a todas.
// Si una falla, Promise.all rechaza con ese error; la misma señal cancela todas.
export function cargarEnParalelo<A, B>(urls: [string, string], signal?: AbortSignal): Promise<[A, B]> {
  return Promise.all([cargarJSON<A>(urls[0], signal), cargarJSON<B>(urls[1], signal)]);
}

// Distingue una cancelación (no es un fallo que mostrar) de un error real.
export const fueCancelada = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";
