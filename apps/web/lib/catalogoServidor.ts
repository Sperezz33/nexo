// Carga del catálogo en el servidor (componentes de servidor de Next.js).
// cache: "no-store" pide datos frescos en cada solicitud: la página se renderiza
// en el servidor bajo demanda (SSR) en lugar de congelarse en el build (SSG).
export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const base = api.replace(/\/+$/, "");
  const respuesta = await fetch(`${base}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status} al cargar el catálogo`;
    try {
      const cuerpo = await respuesta.json();
      if (typeof cuerpo?.error?.mensaje === "string") mensaje = cuerpo.error.mensaje;
    } catch {
      // El cuerpo no era JSON: se conserva el mensaje con el status.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }
  // Un fallo de red rechaza el fetch de arriba y se propaga tal cual.
  return respuesta.json();
}
