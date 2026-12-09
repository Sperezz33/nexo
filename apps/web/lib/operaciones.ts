// Operaciones REST del paso 18 sobre equipos y asignaciones. Autocontenido: el
// taller lo comprueba aislado. Todas son rutas privadas: siempre envían el token.
const API_POR_DEFECTO = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function base(): string {
  try {
    return (process.env.NEXT_PUBLIC_NEXO_API || API_POR_DEFECTO).replace(/\/+$/, "");
  } catch {
    return API_POR_DEFECTO;
  }
}

// HTTP fallido → Error con el mensaje de la API y status; red → se propaga el rechazo;
// 204 → undefined sin leer JSON (no tiene cuerpo).
async function pedir(token: string, ruta: string, metodo = "GET", cuerpo?: unknown): Promise<unknown> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  // Datos privados: ni el navegador ni un intermediario deben guardarlos.
  const init: RequestInit = { method: metodo, headers, cache: "no-store" };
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
      // Sin cuerpo JSON.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

// Equipos
export async function listarEquipos(token: string) {
  return pedir(token, "/equipos");
}

export async function obtenerEquipo(token: string, id: number) {
  return pedir(token, `/equipos/${id}`);
}

export async function crearEquipo(token: string, datos: Record<string, unknown>) {
  return pedir(token, "/equipos", "POST", datos);
}

export async function reemplazarEquipo(token: string, id: number, datos: Record<string, unknown>) {
  return pedir(token, `/equipos/${id}`, "PUT", datos);
}

export async function actualizarEquipo(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir(token, `/equipos/${id}`, "PATCH", cambios);
}

export async function eliminarEquipo(token: string, id: number) {
  await pedir(token, `/equipos/${id}`, "DELETE");
}

// Asignaciones
export async function listarAsignaciones(token: string) {
  return pedir(token, "/asignaciones");
}

export async function obtenerAsignacion(token: string, id: number) {
  return pedir(token, `/asignaciones/${id}`);
}

export async function crearAsignacion(token: string, datos: Record<string, unknown>) {
  return pedir(token, "/asignaciones", "POST", datos);
}

export async function reemplazarAsignacion(token: string, id: number, datos: Record<string, unknown>) {
  return pedir(token, `/asignaciones/${id}`, "PUT", datos);
}

export async function actualizarAsignacion(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir(token, `/asignaciones/${id}`, "PATCH", cambios);
}

export async function eliminarAsignacion(token: string, id: number) {
  await pedir(token, `/asignaciones/${id}`, "DELETE");
}
