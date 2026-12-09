"use client";

import { useState } from "react";
import Link from "next/link";
import type { Mision } from "../../../packages/dominio/tipos";
import { buscarMisiones } from "../../../packages/dominio/buscarMisiones";
import { etiquetaMision, primerRol } from "../../../packages/dominio/etiqueta";

type Props = {
  misiones: Mision[];
};

// Lista de misiones de la portada con búsqueda por nombre. El servidor entrega las
// misiones y el filtrado ocurre en el navegador mientras el usuario escribe.
export function ListaMisiones({ misiones }: Props) {
  const [texto, setTexto] = useState("");
  const visibles = buscarMisiones(misiones, texto);

  return (
    <>
      <div className="campo">
        <label htmlFor="buscar-mision">Buscar misión</label>
        <input
          id="buscar-mision"
          type="search"
          value={texto}
          onChange={evento => setTexto(evento.target.value)}
        />
      </div>
      <p role="status">
        {visibles.length} de {misiones.length} misiones
      </p>
      {visibles.length === 0 ? (
        <p>Sin misiones</p>
      ) : (
        <ul className="rejilla-heroes" aria-label="Misiones">
          {visibles.map(mision => {
            const { nombre, presupuesto } = etiquetaMision(mision);
            return (
              <li key={mision.id} className="tarjeta-mision superficie">
                <h3>{nombre}</h3>
                <p>
                  Presupuesto: {presupuesto} créditos · Objetivo: {mision.objetivo} de potencia
                </p>
                <p>Roles: {mision.rolesRequeridos.join(", ") || primerRol(mision)}</p>
                <Link href={`/formacion/${mision.id}`}>Formar equipo</Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
