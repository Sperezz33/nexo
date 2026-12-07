"use client";

import { useState, type FormEvent } from "react";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { useEquipo } from "../context/equipo";

type Props = { idsValidos: number[] };

// Importa una selección pegada como JSON (por ejemplo [2, 4, 9]). normalizarIds limpia
// la lista (sin convertir textos, sin repetidos) y luego solo se aceptan IDs del catálogo.
// No sustituye a la validación del formulario: el equipo resultante se valida al guardar.
export function ImportarSeleccion({ idsValidos }: Props) {
  const { despachar } = useEquipo();
  const [aviso, setAviso] = useState<{ tipo: "status" | "alert"; texto: string } | null>(null);

  const importar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const texto = String(new FormData(evento.currentTarget).get("seleccion") ?? "");
    let datos: unknown;
    try {
      datos = JSON.parse(texto);
    } catch {
      setAviso({ tipo: "alert", texto: "La selección no es JSON válido. Ejemplo: [2, 4, 9]" });
      return;
    }
    const total = Array.isArray(datos) ? datos.length : 0;
    const ids = normalizarIds(datos).filter(id => idsValidos.includes(id));
    despachar({ tipo: "vaciar" });
    ids.forEach(id => despachar({ tipo: "añadir", id }));
    const usados = Math.min(ids.length, 4);
    setAviso({
      tipo: "status",
      texto: `Importados ${usados} de ${total}; descartados ${total - usados} (inválidos, repetidos, inexistentes o más de 4).`,
    });
  };

  return (
    <form onSubmit={importar} className="campo">
      <label htmlFor="seleccion-importada">Importar selección (JSON)</label>
      <input id="seleccion-importada" name="seleccion" placeholder="[2, 4, 9]" />
      <button type="submit">Importar</button>
      {aviso &&
        (aviso.tipo === "status" ? <p role="status">{aviso.texto}</p> : <p role="alert">{aviso.texto}</p>)}
    </form>
  );
}
