import { useEffect, useState } from "react";
import { cargarMedia, type Calculadora } from "./potenciaWasm";

// Carga el módulo WebAssembly una vez. Mientras llega (o si falla) devuelve null y la
// interfaz sigue usando resumirEquipo en JavaScript. ?wasm=falla simula una carga fallida.
export function useMedia(): Calculadora | null {
  const [calculadora, setCalculadora] = useState<Calculadora | null>(null);
  useEffect(() => {
    let activo = true;
    const falla = new URLSearchParams(location.search).get("wasm") === "falla";
    cargarMedia(falla ? "/no-existe.wasm" : undefined).then(c => {
      if (activo) setCalculadora(c);
    });
    return () => {
      activo = false;
    };
  }, []);
  return calculadora;
}
