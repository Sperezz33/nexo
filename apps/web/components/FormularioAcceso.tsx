"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import { iniciarSesion, registrarUsuario } from "../lib/autenticacion";

type Errores = { usuario?: string; clave?: string; general?: string };

// Registro e inicio de sesión. La sesión recibida se guarda solo en memoria (Context).
export function FormularioAcceso() {
  const { guardarSesion } = useSesion();
  const router = useRouter();
  const [pendiente, setPendiente] = useState<"ingresar" | "registrar" | null>(null);
  const [errores, setErrores] = useState<Errores>({});

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (pendiente) return; // evita un segundo envío mientras espera
    const submitter = (evento.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const accion = submitter?.value === "registrar" ? "registrar" : "ingresar";
    const form = new FormData(evento.currentTarget);
    const usuario = String(form.get("usuario") ?? "").trim();
    const clave = String(form.get("clave") ?? "");

    const nuevos: Errores = {};
    if (usuario.length < 3) nuevos.usuario = "Escribe un alias de al menos 3 caracteres.";
    if (clave.length === 0) nuevos.clave = "Escribe tu clave.";
    setErrores(nuevos);
    if (nuevos.usuario || nuevos.clave) return;

    setPendiente(accion);
    try {
      const metodo = accion === "registrar" ? registrarUsuario : iniciarSesion;
      guardarSesion(await metodo({ usuario, clave }));
      router.push("/");
    } catch (error) {
      const status = (error as { status?: number }).status;
      const mensaje = (error as Error).message;
      setErrores({
        general:
          status === undefined
            ? `Sin conexión con la API: ${mensaje}. Vuelve a intentarlo.`
            : status === 409
              ? `Ese alias ya existe (409). ${mensaje}`
              : `${mensaje} (${status})`,
      });
      setPendiente(null);
    }
  };

  return (
    <form onSubmit={enviar} noValidate aria-describedby={errores.general ? "error-acceso" : undefined}>
      <div className="campo">
        <label htmlFor="usuario">Alias</label>
        <input
          id="usuario"
          name="usuario"
          autoComplete="username"
          aria-invalid={Boolean(errores.usuario)}
          aria-describedby={errores.usuario ? "error-usuario" : undefined}
        />
        {errores.usuario && (
          <p id="error-usuario" className="error-campo">
            {errores.usuario}
          </p>
        )}
      </div>
      <div className="campo">
        <label htmlFor="clave">Clave</label>
        <input
          id="clave"
          name="clave"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errores.clave)}
          aria-describedby={errores.clave ? "error-clave" : undefined}
        />
        {errores.clave && (
          <p id="error-clave" className="error-campo">
            {errores.clave}
          </p>
        )}
      </div>
      {errores.general && (
        <p id="error-acceso" role="alert">
          {errores.general}
        </p>
      )}
      <button
        type="submit"
        name="accion"
        value="ingresar"
        className="boton-primario"
        disabled={Boolean(pendiente)}
      >
        {pendiente === "ingresar" ? "Ingresando…" : "Ingresar"}
      </button>{" "}
      <button type="submit" name="accion" value="registrar" disabled={Boolean(pendiente)}>
        {pendiente === "registrar" ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p>
        Usa un alias propio y una clave exclusiva para NEXO. La sesión vive solo en memoria: al recargar
        vuelves a ingresar.
      </p>
    </form>
  );
}
