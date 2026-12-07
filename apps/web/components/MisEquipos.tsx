"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { useSesion } from "../context/sesion";
import { asignarEquipo } from "../lib/consultas";
import {
  actualizarAsignacion,
  actualizarEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  reemplazarAsignacion,
  reemplazarEquipo,
} from "../lib/operaciones";
import {
  asignacionSchema,
  describirError,
  validarEquipos,
  validarRespuesta,
  type Asignacion,
  type Equipo,
} from "../lib/esquemasApi";

type Props = {
  heroes: Heroe[];
  misiones: Mision[];
};

type Datos =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; equipos: Equipo[]; asignaciones: Asignacion[] };

// Compara integrantes como conjunto: el orden de las casillas no cuenta como cambio.
const mismosIds = (a: number[], b: number[]) => a.length === b.length && a.every(id => b.includes(id));

// Equipos y asignaciones guardados en la API. Todo sale de GET /equipos y
// GET /asignaciones: después de crear, editar o eliminar se vuelve a consultar.
export function MisEquipos({ heroes, misiones }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const token = sesion?.token;
  const [datos, setDatos] = useState<Datos>({ estado: "cargando" });
  const [aviso, setAviso] = useState<{ tipo: "status" | "alert"; texto: string } | null>(null);
  const [editando, setEditando] = useState<Equipo | null>(null);
  const [porEliminar, setPorEliminar] = useState<Equipo | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);

  const nombreHeroe = (id: number) => heroes.find(h => h.id === id)?.nombre ?? `#${id}`;
  const nombreMision = (id: number) => misiones.find(m => m.id === id)?.nombre ?? `Misión ${id}`;

  // Un 401 significa token vencido o revocado: se limpia la sesión y se pide ingresar.
  const fallar = useCallback(
    (error: unknown, pista409 = "") => {
      const { mensaje, status } = describirError(error);
      if (status === 401) limpiarSesion();
      setAviso({ tipo: "alert", texto: status === 409 && pista409 ? `${mensaje}. ${pista409}` : mensaje });
    },
    [limpiarSesion],
  );

  const consultar = useCallback(async (): Promise<Datos> => {
    if (!token) return { estado: "cargando" };
    try {
      const [equipos, asignaciones] = await Promise.all([listarEquipos(token), listarAsignaciones(token)]);
      return {
        estado: "listo",
        equipos: validarEquipos(equipos),
        asignaciones: validarRespuesta(z.array(asignacionSchema), asignaciones),
      };
    } catch (error) {
      if (describirError(error).status === 401) limpiarSesion();
      return { estado: "error", mensaje: describirError(error).mensaje };
    }
  }, [token, limpiarSesion]);

  const recargar = useCallback(async () => setDatos(await consultar()), [consultar]);

  useEffect(() => {
    let activo = true;
    consultar().then(resultado => {
      if (activo) setDatos(resultado);
    });
    return () => {
      activo = false;
    };
  }, [consultar]);

  // Ejecuta una operación, muestra el resultado y vuelve a consultar la API.
  const operar = async (operacion: () => Promise<unknown>, exito: string, pista409?: string) => {
    if (!token) return;
    setAviso(null);
    try {
      await operacion();
      setAviso({ tipo: "status", texto: exito });
      await recargar();
      return true;
    } catch (error) {
      fallar(error, pista409);
      return false;
    }
  };

  if (!sesion) {
    return (
      <p>
        <Link href="/ingresar">Ingresa</Link> para ver y editar tus equipos.
      </p>
    );
  }
  if (datos.estado === "cargando") return <p role="status">Cargando tus equipos…</p>;
  if (datos.estado === "error") {
    return (
      <div role="alert">
        <p>{datos.mensaje}</p>
        <button type="button" onClick={() => recargar()}>
          Reintentar
        </button>
      </div>
    );
  }

  const { equipos, asignaciones } = datos;

  // PATCH si solo cambia el nombre; PUT si cambian los integrantes (reemplaza el recurso).
  const guardarEdicion = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!editando || !token) return;
    const form = new FormData(evento.currentTarget);
    const nombre = String(form.get("nombre") ?? "").trim();
    const integrantes = form.getAll("integrantes").map(Number);
    const ok = mismosIds(integrantes, editando.integrantes)
      ? await operar(() => actualizarEquipo(token, editando.id, { nombre }), "Cambios guardados")
      : await operar(
          () => reemplazarEquipo(token, editando.id, { nombre, integrantes }),
          "Equipo reemplazado",
        );
    if (ok) setEditando(null);
  };

  const pedirConfirmacion = (equipo: Equipo) => {
    setPorEliminar(equipo);
    dialogo.current?.showModal();
  };

  const confirmarEliminar = async () => {
    dialogo.current?.close();
    if (porEliminar && token) {
      await operar(
        () => eliminarEquipo(token, porEliminar.id),
        `Equipo «${porEliminar.nombre}» eliminado`,
        "Quita primero sus asignaciones.",
      );
    }
    setPorEliminar(null);
  };

  const asignar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!token) return;
    const form = new FormData(evento.currentTarget);
    // Paso 22: el botón Asignar usa la mutación GraphQL; luego operar() vuelve a consultar la lista.
    await operar(
      () =>
        asignarEquipo(token, {
          equipoId: Number(form.get("equipoId")),
          misionId: Number(form.get("misionId")),
        }),
      "Equipo asignado",
    );
  };

  // PATCH cambia solo la misión; PUT reemplaza equipo y misión a la vez.
  const reasignar = async (asignacion: Asignacion, evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!token) return;
    const form = new FormData(evento.currentTarget);
    const equipoId = Number(form.get("equipoId"));
    const misionId = Number(form.get("misionId"));
    if (equipoId === asignacion.equipoId) {
      await operar(() => actualizarAsignacion(token, asignacion.id, { misionId }), "Misión actualizada");
    } else {
      await operar(
        () => reemplazarAsignacion(token, asignacion.id, { equipoId, misionId }),
        "Asignación reemplazada",
      );
    }
  };

  return (
    <>
      {aviso &&
        (aviso.tipo === "status" ? <p role="status">{aviso.texto}</p> : <p role="alert">{aviso.texto}</p>)}

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos</h2>
        {equipos.length === 0 ? (
          <p>
            Todavía no tienes equipos. <Link href="/formacion/1">Forma uno</Link>.
          </p>
        ) : (
          <ul className="lista-equipos">
            {equipos.map(equipo => (
              <li key={equipo.id}>
                <strong>{equipo.nombre}</strong>
                <p>
                  {equipo.integrantes.map(nombreHeroe).join(", ")} · coste {equipo.coste} · potencia{" "}
                  {equipo.potencia} · {equipo.roles.join(", ")}
                </p>
                <button type="button" onClick={() => setEditando(equipo)}>
                  Editar
                </button>{" "}
                <button type="button" onClick={() => pedirConfirmacion(equipo)}>
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editando && (
        <form key={editando.id} onSubmit={guardarEdicion} aria-label={`Editar ${editando.nombre}`}>
          <h2>Editar equipo</h2>
          <div className="campo">
            <label htmlFor="editar-nombre">Nombre del equipo</label>
            <input id="editar-nombre" name="nombre" defaultValue={editando.nombre} required minLength={3} />
          </div>
          <fieldset>
            <legend>Integrantes (2 a 4)</legend>
            {heroes.map(heroe => (
              <label key={heroe.id} className="opcion">
                <input
                  type="checkbox"
                  name="integrantes"
                  value={heroe.id}
                  defaultChecked={editando.integrantes.includes(heroe.id)}
                />{" "}
                {heroe.nombre}
              </label>
            ))}
          </fieldset>
          <button type="submit">Guardar cambios</button>{" "}
          <button type="button" onClick={() => setEditando(null)}>
            Cancelar
          </button>
        </form>
      )}

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones</h2>
        {equipos.length > 0 && (
          <form onSubmit={asignar} className="fila-formulario">
            <label>
              Equipo{" "}
              <select name="equipoId">
                {equipos.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </label>{" "}
            <label>
              Misión{" "}
              <select name="misionId">
                {misiones.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </label>{" "}
            <button type="submit">Asignar</button>
          </form>
        )}
        {asignaciones.length === 0 ? (
          <p>Sin asignaciones.</p>
        ) : (
          <ul className="lista-equipos">
            {asignaciones.map(asignacion => (
              <li key={asignacion.id}>
                <form onSubmit={evento => reasignar(asignacion, evento)} className="fila-formulario">
                  <label>
                    Equipo{" "}
                    <select name="equipoId" defaultValue={asignacion.equipoId}>
                      {equipos.map(e => (
                        <option key={e.id} value={e.id}>
                          {e.nombre}
                        </option>
                      ))}
                    </select>
                  </label>{" "}
                  <label>
                    Misión{" "}
                    <select name="misionId" defaultValue={asignacion.misionId}>
                      {misiones.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                  </label>{" "}
                  <button type="submit">Cambiar asignación</button>{" "}
                  <button
                    type="button"
                    onClick={() =>
                      operar(() => eliminarAsignacion(token!, asignacion.id), "Asignación quitada")
                    }
                  >
                    Quitar{" "}
                    <span className="visualmente-oculto">
                      asignación a {nombreMision(asignacion.misionId)}
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <dialog ref={dialogo} aria-labelledby="titulo-confirmar" onClose={() => setPorEliminar(null)}>
        <h2 id="titulo-confirmar">¿Eliminar «{porEliminar?.nombre}»?</h2>
        <p>Esta acción no se puede deshacer.</p>
        <button type="button" onClick={confirmarEliminar}>
          Sí, eliminar
        </button>{" "}
        <button type="button" onClick={() => dialogo.current?.close()}>
          Cancelar
        </button>
      </dialog>
    </>
  );
}
