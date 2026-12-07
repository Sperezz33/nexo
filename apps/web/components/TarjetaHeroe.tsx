"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { estadisticas } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { estiloRetrato } from "../lib/retrato";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = {
  heroe: Heroe;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
// Reclutar despacha { tipo: "añadir", id } al EquipoContext; el reducer decide si cabe.
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const seleccionada = ids.includes(heroe.id);
  const { arte } = heroe;
  return (
    <article className={seleccionada ? "tarjeta-heroe seleccionada" : "tarjeta-heroe"}>
      {arte && <div className="retrato" role="img" aria-label={heroe.nombre} style={estiloRetrato(arte)} />}
      <small>{heroe.rol}</small>
      <h3>
        <EnlaceHeroe heroe={heroe} />
      </h3>
      <p>{heroe.coste} créditos</p>
      <dl className="estadisticas">
        {estadisticas(heroe).map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        aria-pressed={seleccionada}
        onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
      >
        Reclutar
      </button>
    </article>
  );
}
