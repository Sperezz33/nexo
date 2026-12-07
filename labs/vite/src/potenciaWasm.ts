import type { Heroe } from "../../../packages/dominio/tipos";

export type Media = (fuerza: number, inteligencia: number, velocidad: number) => number;
export type Calculadora = { media: Media; origen: "WebAssembly" | "JavaScript"; aviso?: string };

// Respaldo en JavaScript: misma fórmula que wasm/potencia.wat.
export const mediaJS: Media = (fuerza, inteligencia, velocidad) => (fuerza + inteligencia + velocidad) / 3;

// Carga potencia.wasm con instantiateStreaming (compila mientras descarga). Si el binario
// no llega, no compila o no exporta `media`, se usa el respaldo en JavaScript.
export async function cargarMedia(url = "/potencia.wasm"): Promise<Calculadora> {
  try {
    const respuesta = fetch(url).then(r =>
      r.ok ? r : Promise.reject(new Error(`Error ${r.status} al cargar ${url}`)),
    );
    const { instance } = await WebAssembly.instantiateStreaming(respuesta);
    const media = instance.exports.media;
    if (typeof media !== "function") throw new Error("potencia.wasm no exporta media");
    return { media: media as Media, origen: "WebAssembly" };
  } catch (error) {
    return {
      media: mediaJS,
      origen: "JavaScript",
      aviso: error instanceof Error ? error.message : String(error),
    };
  }
}

// Suma las medias sin redondear y redondea una sola vez al final (como resumirEquipo).
export const potenciaEquipo = (heroes: Heroe[], media: Media): number =>
  Math.round(heroes.reduce((total, h) => total + media(h.fuerza, h.inteligencia, h.velocidad), 0));
