"use server";

import { revalidatePath } from "next/cache";
import { invalidarCatalogo } from "../lib/catalogo";

// Server Action del botón «Actualizar»: vacía la caché del catálogo y vuelve a
// renderizar las páginas con datos frescos de la API.
export async function actualizarCatalogo(): Promise<void> {
  invalidarCatalogo();
  revalidatePath("/", "layout");
}
