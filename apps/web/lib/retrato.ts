import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";

// El atlas de retratos de la API pesa ~3,3 MB en PNG y es la imagen LCP del catálogo.
// getImageProps pasa la URL por el optimizador de Next (/_next/image): la sirve en
// WebP/AVIF, con caché propia, sin cambiar el recorte del sprite con background-position.
function urlOptimizada(src: string): string {
  return getImageProps({ src, alt: "", width: 1536, height: 1024, quality: 75 }).props.src;
}

export function estiloRetrato(arte: NonNullable<Heroe["arte"]>): CSSProperties {
  return {
    backgroundImage: `url(${urlOptimizada(arte.retrato)})`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
  };
}
