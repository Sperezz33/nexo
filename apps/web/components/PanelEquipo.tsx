"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo, rolesFaltantes } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { equipoSchema, type DatosEquipo, type EntradaFormulario } from "../lib/formulario";
import { interpretarEquipo } from "../lib/respuestaEquipo";
import { crearEquipo } from "../lib/servicios";
import { Pendiente } from "./Pendiente";

type Props = {
  mision: Mision;
  heroes: Heroe[];
};

// Panel lateral de la formación: el equipo actual, sus cifras y el formulario para guardar.
// React Hook Form + zodResolver validan con el mismo equipoSchema que leerFormulario.
export function PanelEquipo({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [guardado, setGuardado] = useState<string | null>(null);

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
      setGuardado(
        `${resultado.equipo.nombre} (ID ${resultado.equipo.id}, potencia ${resultado.equipo.potencia})`,
      );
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
            {guardado && <p role="status">Equipo guardado: {guardado}</p>}
            {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
          </>
        ) : (
          <p>
            <Link href="/ingresar">Ingresa</Link> para guardar el equipo.
          </p>
        )}
      </form>
      <Pendiente pasos={[22]} titulo="Asignar a la misión">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a la misión con asignarEquipo
        por GraphQL (paso 22) o con crearAsignacion.
      </Pendiente>
    </aside>
  );
}
