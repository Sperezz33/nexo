// Paso 28: comprueba que el frontend publicado y la API respondan.
// Se ejecuta con Node, así no depende del CORS del frontend.
export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const sinBarras = (url: string) => url.replace(/\/+$/, "");
  // null = no hubo respuesta (error de red). Un 404 o 503 sí es una respuesta.
  const consultar = async (url: string): Promise<number | null> => {
    try {
      return (await fetch(url, { method: "GET" })).status;
    } catch {
      return null;
    }
  };

  const [estadoFrontend, estadoApi] = await Promise.all([
    consultar(`${sinBarras(frontend)}/catalogo`),
    consultar(`${sinBarras(api)}/salud`),
  ]);

  return {
    lista: estadoFrontend === 200 && estadoApi === 200,
    frontend: estadoFrontend,
    api: estadoApi,
  };
}
