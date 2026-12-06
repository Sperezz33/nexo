"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo, rolesFaltantes } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo } from "../lib/servicios";
import { Pendiente } from "./Pendiente";

type Props = {
  mision: Mision;
  heroes: Heroe[];
};

type Envio =
  | { estado: "inactivo" }
  | { estado: "enviando" }
  | { estado: "guardado"; nombre: string }
  | { estado: "error"; mensaje: string };

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [envio, setEnvio] = useState<Envio>({ estado: "inactivo" });

  // Los datos de cada héroe salen del catálogo; el Context solo guarda IDs.
  const integrantes = heroes.filter(heroe => ids.includes(heroe.id));
  const { coste, potencia } = resumirEquipo(integrantes);
  const faltan = rolesFaltantes(integrantes, mision.rolesRequeridos);

  const guardar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!sesion) return;
    setEnvio({ estado: "enviando" });
    try {
      const creado = (await crearEquipo(sesion.token, { nombre: nombre.trim(), integrantes: ids })) as {
        nombre?: string;
      };
      setEnvio({ estado: "guardado", nombre: creado.nombre ?? nombre });
    } catch (error) {
      setEnvio({ estado: "error", mensaje: error instanceof Error ? error.message : "Error desconocido" });
    }
  };

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        {mision.nombre} · {ids.length} de 4 héroes
      </p>
      <ol aria-label="Puestos del escuadrón">
        {Array.from({ length: 4 }, (_, puesto) => {
          const heroe = integrantes[puesto];
          return (
            <li key={puesto}>
              {heroe ? (
                <>
                  {heroe.nombre} ({heroe.rol}){" "}
                  <button type="button" onClick={() => despachar({ tipo: "retirar", id: heroe.id })}>
                    Retirar <span className="visualmente-oculto">a {heroe.nombre}</span>
                  </button>
                </>
              ) : (
                "Puesto libre"
              )}
            </li>
          );
        })}
      </ol>
      <dl className="estadisticas">
        <div>
          <dt>Coste</dt>
          <dd>
            {coste} / {mision.presupuesto}
          </dd>
        </div>
        <div>
          <dt>Potencia</dt>
          <dd>
            {potencia} / {mision.objetivo}
          </dd>
        </div>
        <div>
          <dt>Roles</dt>
          <dd>{faltan.length === 0 ? "Cubiertos" : `Falta ${faltan.join(", ")}`}</dd>
        </div>
      </dl>
      {coste > mision.presupuesto && <p role="alert">El equipo supera el presupuesto.</p>}

      {sesion ? (
        <form onSubmit={guardar}>
          <div className="campo">
            <label htmlFor="nombre-equipo">Nombre del equipo</label>
            <input id="nombre-equipo" value={nombre} onChange={evento => setNombre(evento.target.value)} />
          </div>
          <button type="submit" disabled={envio.estado === "enviando"}>
            {envio.estado === "enviando" ? "Guardando…" : "Guardar equipo"}
          </button>
          {envio.estado === "guardado" && <p role="status">Equipo guardado: {envio.nombre}</p>}
          {envio.estado === "error" && <p role="alert">{envio.mensaje}</p>}
        </form>
      ) : (
        <p>
          <Link href="/ingresar">Ingresa</Link> para guardar el equipo.
        </p>
      )}
      <Pendiente pasos={[21, 22]} titulo="Asignar a la misión">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a la misión con asignarEquipo
        por GraphQL (paso 22) o con crearAsignacion.
      </Pendiente>
    </aside>
  );
}
