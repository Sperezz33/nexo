"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo, rolesFaltantes } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { ImportarSeleccion } from "./ImportarSeleccion";
import { useSesion } from "../context/sesion";
import { equipoSchema, type DatosEquipo, type EntradaFormulario } from "../lib/formulario";
import { asignarEquipo } from "../lib/consultas";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { crearEquipo } from "../lib/servicios";

type Props = {
  mision: Mision;
  heroes: Heroe[];
};

// Panel lateral de la formación: el equipo actual, sus cifras y el formulario para guardar.
// React Hook Form + zodResolver validan con el mismo equipoSchema que leerFormulario.
export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [guardado, setGuardado] = useState<Equipo | null>(null);
  const [asignacion, setAsignacion] = useState<
    | { estado: "inactivo" }
    | { estado: "enviando" }
    | { estado: "hecho"; id: number }
    | { estado: "error"; mensaje: string }
  >({ estado: "inactivo" });

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<EntradaFormulario, unknown, DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: { nombre: "", integrantes: ids },
  });

  // Campos dinámicos: los integrantes salen del EquipoContext. Cada vez que se recluta
  // o se retira un héroe, el valor del formulario se actualiza (y se revalida si ya se envió).
  useEffect(() => {
    setValue("integrantes", ids, { shouldValidate: isSubmitted });
  }, [ids, isSubmitted, setValue]);

  // Los datos de cada héroe salen del catálogo; el Context solo guarda IDs.
  const integrantes = heroes.filter(heroe => ids.includes(heroe.id));
  const { coste, potencia } = resumirEquipo(integrantes);
  const faltan = rolesFaltantes(integrantes, mision.rolesRequeridos);

  // Solo llega aquí con success de Zod: data ya trae el nombre recortado y los IDs numéricos.
  const guardar = async (datos: DatosEquipo) => {
    if (!sesion) return;
    setGuardado(null);
    setAsignacion({ estado: "inactivo" });
    try {
      // Paso 21: la respuesta se valida antes de renderizarla. Un fallo de formato no es
      // un rechazo HTTP ni de red: el equipo pudo guardarse, pero no se puede mostrar.
      const resultado = interpretarEquipo(await crearEquipo(sesion.token, datos));
      if (!resultado.ok) {
        setError("root.servidor", {
          message: `${resultado.error}: la API respondió con un formato inesperado.`,
        });
        return;
      }
      setGuardado(resultado.equipo);
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401) limpiarSesion();
      // Errores del servidor (400, 401, 409, red) junto al botón de guardar.
      setError("root.servidor", {
        message:
          status === undefined
            ? `Sin conexión con la API: ${(error as Error).message}. Vuelve a intentarlo.`
            : `${(error as Error).message} (${status})`,
      });
    }
  };

  // Paso 22: mutación GraphQL asignarEquipo. Un `errors` con HTTP 200 también es fallo
  // (por ejemplo, un equipo que no cumple los requisitos de la misión) y permite reintentar.
  const asignar = async () => {
    if (!sesion || !guardado) return;
    setAsignacion({ estado: "enviando" });
    try {
      const hecha = await asignarEquipo(sesion.token, { equipoId: guardado.id, misionId: mision.id });
      setAsignacion({ estado: "hecho", id: hecha.id });
    } catch (error) {
      if ((error as { status?: number }).status === 401) limpiarSesion();
      setAsignacion({ estado: "error", mensaje: (error as Error).message });
    }
  };

  const errorIntegrantes = errors.integrantes?.message ?? errors.integrantes?.root?.message;

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        {mision.nombre} · {ids.length} de 4 héroes
      </p>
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

      <ImportarSeleccion idsValidos={heroes.map(heroe => heroe.id)} />
      <form onSubmit={handleSubmit(guardar)} noValidate>
        <fieldset aria-describedby={errorIntegrantes ? "error-integrantes" : undefined}>
          <legend>Puestos del escuadrón</legend>
          <ol>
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
          {errorIntegrantes && (
            <p id="error-integrantes" className="error-campo">
              {errorIntegrantes}
            </p>
          )}
        </fieldset>

        {sesion ? (
          <>
            <div className="campo">
              <label htmlFor="nombre-equipo">Nombre del equipo</label>
              <input
                id="nombre-equipo"
                aria-invalid={Boolean(errors.nombre)}
                aria-describedby={errors.nombre ? "error-nombre" : undefined}
                {...register("nombre")}
              />
              {errors.nombre && (
                <p id="error-nombre" className="error-campo">
                  {errors.nombre.message}
                </p>
              )}
            </div>
            <button type="submit" className="boton-primario" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar equipo"}
            </button>
            {guardado && (
              <p role="status">
                Equipo guardado: {guardado.nombre} (ID {guardado.id}, potencia {guardado.potencia})
              </p>
            )}
            {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
          </>
        ) : (
          <p>
            <Link href="/ingresar">Ingresa</Link> para guardar el equipo.
          </p>
        )}
      </form>
      {guardado && sesion && (
        <div className="asignar">
          <button type="button" onClick={asignar} disabled={asignacion.estado === "enviando"}>
            {asignacion.estado === "enviando"
              ? "Asignando…"
              : asignacion.estado === "error"
                ? "Reintentar asignación"
                : `Asignar a ${mision.nombre}`}
          </button>
          {asignacion.estado === "hecho" && (
            <p role="status">
              Equipo asignado a la misión (asignación {asignacion.id}).{" "}
              <Link href="/equipos">Ver mis equipos</Link>
            </p>
          )}
          {asignacion.estado === "error" && <p role="alert">{asignacion.mensaje}</p>}
        </div>
      )}
    </aside>
  );
}
