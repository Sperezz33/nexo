"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSesion } from "../context/sesion";
import {
  crearMision,
  misionNuevaSchema,
  ROLES_MISION,
  type EntradaMision,
  type MisionNueva,
} from "../lib/misiones";

type Props = {
  lugares: { id: number; nombre: string }[];
};

type Campo = "nombre" | "lugarId" | "presupuesto" | "objetivo";

// Publicar misión. La cabecera solo enlaza aquí a coordinadores, pero la API es la que
// verifica el permiso: un operador que entre por la URL recibe 403 «Acceso denegado».
export function FormularioMision({ lugares }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const [creada, setCreada] = useState<{ id: number; nombre: string } | null>(null);
  const [denegado, setDenegado] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EntradaMision, unknown, MisionNueva>({
    resolver: zodResolver(misionNuevaSchema),
    defaultValues: { nombre: "", rolesRequeridos: [] },
  });

  if (!sesion) {
    return (
      <p>
        <Link href="/ingresar">Ingresa</Link> con una cuenta coordinadora para publicar misiones.
      </p>
    );
  }

  const publicar = async (datos: MisionNueva) => {
    setCreada(null);
    setDenegado(false);
    try {
      setCreada(await crearMision(sesion.token, datos));
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401) limpiarSesion();
      if (status === 403) setDenegado(true);
      else
        setError("root.servidor", { message: `${(error as Error).message}${status ? ` (${status})` : ""}` });
    }
  };

  const campo = (id: Campo, etiqueta: string, entrada: React.ReactNode) => (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {entrada}
      {errors[id] && (
        <p id={`error-${id}`} className="error-campo">
          {errors[id]?.message}
        </p>
      )}
    </div>
  );
  const accesible = (id: Campo) => ({
    id,
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? `error-${id}` : undefined,
  });

  return (
    <form onSubmit={handleSubmit(publicar)} noValidate>
      {sesion.usuario.rol !== "coordinador" && (
        <p>Tu cuenta es operadora: la API rechazará la publicación con 403.</p>
      )}
      {campo("nombre", "Nombre de la misión", <input {...accesible("nombre")} {...register("nombre")} />)}
      {campo(
        "lugarId",
        "Lugar",
        <select {...accesible("lugarId")} {...register("lugarId", { valueAsNumber: true })} defaultValue="">
          <option value="" disabled>
            Elige un lugar
          </option>
          {lugares.map(lugar => (
            <option key={lugar.id} value={lugar.id}>
              {lugar.nombre}
            </option>
          ))}
        </select>,
      )}
      {campo(
        "presupuesto",
        "Presupuesto (1 a 1000)",
        <input
          type="number"
          {...accesible("presupuesto")}
          {...register("presupuesto", { valueAsNumber: true })}
        />,
      )}
      {campo(
        "objetivo",
        "Objetivo de potencia (1 a 400)",
        <input type="number" {...accesible("objetivo")} {...register("objetivo", { valueAsNumber: true })} />,
      )}
      <fieldset aria-describedby={errors.rolesRequeridos ? "error-roles" : undefined}>
        <legend>Roles requeridos</legend>
        {ROLES_MISION.map(rol => (
          <label key={rol} className="opcion">
            <input type="checkbox" value={rol} {...register("rolesRequeridos")} /> {rol}
          </label>
        ))}
        {errors.rolesRequeridos && (
          <p id="error-roles" className="error-campo">
            {errors.rolesRequeridos.message ?? errors.rolesRequeridos.root?.message}
          </p>
        )}
      </fieldset>
      <button type="submit" className="boton-primario" disabled={isSubmitting}>
        {isSubmitting ? "Publicando…" : "Publicar misión"}
      </button>
      {creada && (
        <p role="status">
          Misión publicada: {creada.nombre} (ID {creada.id}).
        </p>
      )}
      {denegado && (
        <p role="alert">Acceso denegado: solo una cuenta coordinadora puede publicar misiones (403).</p>
      )}
      {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
    </form>
  );
}
