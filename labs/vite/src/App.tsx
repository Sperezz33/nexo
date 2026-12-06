import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { type EstadoCarga, cargando, conError, listo } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, retirar, MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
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
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const onReclutar = (heroe: Heroe) => setEquipo(actual => reclutar(actual, heroe));
  const onRetirar = (id: number) => setEquipo(actual => retirar(actual, id));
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
  const resumen = resumirEquipo(equipo);

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO · Central de héroes</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <p role="status">Buscando héroes…</p>}
    {catalogo.estado === "error" && <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <label className="buscador">Buscar por nombre
        <input type="search" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Ej.: Bruma" />
      </label>
      <section className="equipo" aria-label="Tu equipo">
        <h3>Tu equipo · {equipo.length} de {MAXIMO_INTEGRANTES}</h3>
        <p role="status" className="seleccion">{equipo.length === 0 ? "Aún no has reclutado a nadie." : `${resumen.coste} créditos · ${resumen.potencia} de potencia · roles: ${resumen.roles.join(", ")}`}</p>
        <ul>{equipo.map(integrante => (
          <li key={integrante.id}>{integrante.nombre} <button type="button" onClick={() => onRetirar(integrante.id)}>Retirar</button></li>
        ))}</ul>
      </section>
      {visibles.length === 0 && <p>Ningún héroe coincide con «{busqueda}».</p>}
      <div className="catalogo">{visibles.map(heroe => (
        <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={onReclutar} seleccionada={equipo.some(integrante => integrante.id === heroe.id)} />
      ))}</div>
    </>}
  </main>;
}
