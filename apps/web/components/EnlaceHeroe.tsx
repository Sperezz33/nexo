import React from "react";

// Ruta del expediente de un héroe. Solo acepta IDs enteros positivos: un 0, un negativo
// o un decimal producirían una URL que la API nunca podría resolver.
export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) throw new Error(`ID de héroe inválido: ${id}`);
  return `/heroes/${id}`;
}

// Enlace con <a>: funciona igual al navegar y al recargar /heroes/[id] directamente.
export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }) {
  return <a href={rutaHeroe(heroe.id)}>{heroe.nombre}</a>;
}
