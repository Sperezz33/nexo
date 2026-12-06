// Servicios web del paso 17. Autocontenido: el taller lo comprueba aislado.
export type EntradaEquipo = { nombre: string; integrantes: number[] };

const API_POR_DEFECTO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

// Next.js reemplaza process.env.NEXT_PUBLIC_NEXO_API por su valor al compilar.
// Fuera de Next (sin process) se usa la base del contrato docente.
function base(): string {
  try {
    return (process.env.NEXT_PUBLIC_NEXO_API || API_POR_DEFECTO).replace(/\/+$/, "");
  } catch {
    return API_POR_DEFECTO;
  }
}

type Opciones = { metodo?: string; token?: string; cuerpo?: unknown };

// Una sola función hace la petición y traduce los errores:
// - HTTP fallido → Error con el mensaje de la API y status numérico.
// - Fallo de red → el fetch rechaza y el error se propaga.
// - 204 → undefined sin leer JSON.
async function pedir(ruta: string, { metodo = "GET", token, cuerpo }: Opciones = {}): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const init: RequestInit = { method: metodo, headers };
  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(cuerpo);
  }
  const respuesta = await fetch(`${base()}${ruta}`, init);
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const datos = await respuesta.json();
      if (typeof datos?.error?.mensaje === "string") mensaje = datos.error.mensaje;
    } catch {
      // Sin cuerpo JSON: queda el mensaje con el status.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

export async function obtenerHeroes(pagina: number) {
  return pedir(`/heroes?pagina=${pagina}`);
}

export async function obtenerHeroe(id: number) {
  return pedir(`/heroes/${id}`);
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return pedir("/equipos", { metodo: "POST", token, cuerpo: datos });
}
