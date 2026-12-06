"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { cerrarSesion } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const { despachar } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  // 204 o 401: la sesión remota ya no sirve, se limpia la local y los datos privados.
  // Fallo de red: no se confirma el cierre; se muestra el error y se puede reintentar.
  const salir = async () => {
    if (!sesion) return;
    setSaliendo(true);
    setError(null);
    try {
      await cerrarSesion(sesion.token);
    } catch (fallo) {
      if ((fallo as { status?: number }).status !== 401) {
        setError(`No se pudo cerrar sesión: ${(fallo as Error).message}. Reintenta.`);
        setSaliendo(false);
        return;
      }
    }
    despachar({ tipo: "vaciar" });
    limpiarSesion();
    setSaliendo(false);
    router.push("/ingresar");
  };

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map(enlace => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>
            {sesion.usuario.usuario} · {sesion.usuario.rol}
          </span>
          <button type="button" className="boton-primario" onClick={salir} disabled={saliendo}>
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
