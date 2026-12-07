"use client";

import { useRef } from "react";
import type { MisionGraphql } from "../lib/consultas";

type Props = {
  briefing: MisionGraphql;
  presupuesto: number;
  objetivo: number;
  roles: string[];
};

// Briefing en un <dialog> modal: showModal() deja el resto de la página inerte
// (el foco queda atrapado dentro), Escape lo cierra y al cerrar el foco vuelve al
// botón que lo abrió.
export function BriefingMision({ briefing, presupuesto, objetivo, roles }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button ref={boton} type="button" onClick={() => dialogo.current?.showModal()}>
        Ver briefing
      </button>
      <dialog ref={dialogo} aria-labelledby="titulo-briefing" onClose={() => boton.current?.focus()}>
        <h2 id="titulo-briefing">{briefing.nombre}</h2>
        <p>
          Lugar: <strong>{briefing.lugar.nombre}</strong>
        </p>
        <p>
          Presupuesto: {presupuesto} créditos · Objetivo: {objetivo} de potencia
        </p>
        <p>Roles requeridos: {roles.join(", ")}</p>
        <h3>Héroes disponibles para esta misión</h3>
        <ul>
          {briefing.heroes.map(heroe => (
            <li key={heroe.id}>
              {heroe.nombre} · {heroe.rol}
            </li>
          ))}
        </ul>
        <button type="button" autoFocus onClick={() => dialogo.current?.close()}>
          Cerrar briefing
        </button>
      </dialog>
    </>
  );
}
