import { useCallback, useEffect, useRef, useState } from "react";
import { cargarEnParalelo, fueCancelada } from "../../../packages/dominio/cargar";
import { type EstadoCarga, cargando, conError, listo } from "../../../packages/dominio/estado";
import { type Catalogo, lugaresSchema, validarCatalogo } from "../../../packages/dominio/esquemas";

export type DatosCatalogo = Catalogo & { lugares: Map<number, string> };

// Con ?fixture=coste-texto se carga un catálogo con un coste escrito como texto,
// para comprobar que la validación lo rechaza y la UI muestra el error.
const fixture = new URLSearchParams(location.search).get("fixture");

// Catálogo y lugares son independientes: se piden a la vez con Promise.all.
async function pedirDatos(api: string, signal: AbortSignal): Promise<DatosCatalogo> {
  if (fixture === "coste-texto") {
    const json = (await import("./fixtures/catalogo-coste-texto.json")).default;
    return { ...validarCatalogo(json), lugares: new Map() };
  }
  const [catalogo, lugares] = await cargarEnParalelo<unknown, unknown>(
    [api + "/catalogo", api + "/lugares"],
    signal,
  );
  const { results } = lugaresSchema.parse(lugares);
  return { ...validarCatalogo(catalogo), lugares: new Map(results.map(({ id, nombre }) => [id, nombre])) };
}

// Hook propio: encapsula estado, efecto y limpieza de la carga del catálogo.
// Quien lo usa solo ve { estado, reintentar, cancelar } y no sabe nada de fetch.
export function useCatalogo(api: string) {
  const [estado, setEstado] = useState<EstadoCarga<DatosCatalogo>>(cargando());
  const [intento, setIntento] = useState(0);
  const peticion = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    peticion.current = controller;
    pedirDatos(api, controller.signal)
      .then(datos => setEstado(listo(datos)))
      .catch((e: unknown) => {
        if (fueCancelada(e) || controller.signal.aborted) return;
        setEstado(conError(e instanceof Error ? e.message : String(e)));
      });
    // Limpieza: al desmontar, al cambiar `api` o al reintentar se aborta la petición
    // anterior; su respuesta tardía ya no puede escribir en un componente que no existe.
    return () => controller.abort();
  }, [api, intento]);

  // useCallback no es por rendimiento: da una referencia estable a las funciones
  // que se pasan a botones. No se añadió más memoización porque no hubo una
  // medición que la justificara.
  // El estado "cargando" se pone en el evento (no dentro del efecto) para evitar un
  // render en cascada; la carga inicial ya empieza en "cargando".
  const reintentar = useCallback(() => {
    setEstado(cargando());
    setIntento(n => n + 1);
  }, []);
  const cancelar = useCallback(() => {
    peticion.current?.abort();
    setEstado(conError("Carga cancelada. Puedes reintentar."));
  }, []);

  return { estado, reintentar, cancelar };
}
