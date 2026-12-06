import { validarCatalogo, type Catalogo } from "../../../packages/dominio/esquemas";
import { cargarCatalogoServidor } from "./catalogoServidor";
import { API_NEXO } from "./config";

// El servidor recibe JSON desconocido y lo valida con Zod antes de dibujarlo.
export async function catalogoValidado(): Promise<Catalogo> {
  return validarCatalogo(await cargarCatalogoServidor(API_NEXO));
}
