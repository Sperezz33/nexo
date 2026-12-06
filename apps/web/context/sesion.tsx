"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { obtenerUsuarioActual, type Sesion, type Usuario } from "../lib/autenticacion";

export type { Sesion, Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión.
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  // Token vigente: una respuesta que llegue tarde con otro token se descarta.
  const tokenActual = useRef<string | null>(null);

  const guardarSesion = useCallback((nueva: Sesion) => {
    tokenActual.current = nueva.token;
    setSesion(nueva);
  }, []);

  const limpiarSesion = useCallback(() => {
    tokenActual.current = null;
    setSesion(null);
  }, []);

  const token = sesion?.token;
  const expiraEn = sesion?.expiraEn;

  // Confirma el usuario con GET /auth/me: el rol lo decide el servidor, no la app.
  // Un 401 limpia la sesión; si ya se cerró sesión, la respuesta no reconecta a nadie.
  useEffect(() => {
    if (!token) return;
    obtenerUsuarioActual(token).then(
      usuario => {
        if (tokenActual.current === token) setSesion(actual => (actual ? { ...actual, usuario } : actual));
      },
      (error: { status?: number }) => {
        if (error?.status === 401 && tokenActual.current === token) limpiarSesion();
      },
    );
  }, [token, limpiarSesion]);

  // Al vencer el token la sesión termina sola.
  useEffect(() => {
    if (!expiraEn) return;
    const restante = new Date(expiraEn).getTime() - Date.now();
    if (Number.isNaN(restante)) return;
    const temporizador = setTimeout(limpiarSesion, Math.max(0, Math.min(restante, 2_147_000_000)));
    return () => clearTimeout(temporizador);
  }, [expiraEn, limpiarSesion]);

  return (
    <SesionContext.Provider value={{ sesion, guardarSesion, limpiarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
