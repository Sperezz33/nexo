import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { type EstadoCarga, cargando, conError, listo } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Con ?fixture=coste-texto el laboratorio carga un catálogo con un coste escrito como
// texto, para comprobar que la validación lo rechaza y la UI muestra el error.
const fixture = new URLSearchParams(location.search).get("fixture");

async function pedirCatalogo(signal: AbortSignal): Promise<unknown> {
  if (fixture === "coste-texto") return (await import("./fixtures/catalogo-coste-texto.json")).default;
  const respuesta = await fetch(API + "/catalogo", { signal });
  if (!respuesta.ok) throw new Error("No pudimos cargar los héroes");
  return respuesta.json();
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>(cargando());
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setCatalogo(cargando());
    pedirCatalogo(controller.signal)
      .then(datos => setCatalogo(listo(validarCatalogo(datos))))
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setCatalogo(conError(e instanceof Error ? e.message : String(e)));
      });
    return () => controller.abort();
  }, [intento]);

  const visibles = catalogo.estado === "listo" ? filtrarHeroes(catalogo.datos, busqueda) : [];
  const resumen = resumirEquipo(visibles.slice(0, 3));

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO · Central de héroes</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <p role="status">Buscando héroes…</p>}
    {catalogo.estado === "error" && <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <label className="buscador">Buscar por nombre
        <input type="search" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Ej.: Bruma" />
      </label>
      <p role="status" className="seleccion">{seleccionado ? `Héroe seleccionado: ${seleccionado.nombre}` : "Aún no has reclutado a nadie."}</p>
      <p className="resumen">Tres primeros visibles: {resumen.coste} créditos · {resumen.potencia} de potencia · roles: {resumen.roles.join(", ") || "ninguno"}</p>
      {visibles.length === 0 && <p>Ningún héroe coincide con «{busqueda}».</p>}
      <div className="catalogo">{visibles.map(heroe => (
        <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={setSeleccionado} seleccionada={seleccionado?.id === heroe.id} />
      ))}</div>
    </>}
  </main>;
}
