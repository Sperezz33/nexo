import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { type EstadoCarga, cargando, conError, listo } from "../../../packages/dominio/estado";
import { type Catalogo, lugaresSchema, validarCatalogo } from "../../../packages/dominio/esquemas";
import { cargarEnParalelo, fueCancelada } from "../../../packages/dominio/cargar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, retirar, MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Import dinámico: el briefing solo se descarga cuando alguien lo abre. En el build
// aparece como un chunk aparte (BriefingMision-*.js) que no está en la carga inicial.
const BriefingMision = lazy(() => import("./BriefingMision"));

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Con ?fixture=coste-texto el laboratorio carga un catálogo con un coste escrito como
// texto, para comprobar que la validación lo rechaza y la UI muestra el error.
const fixture = new URLSearchParams(location.search).get("fixture");

type Datos = Catalogo & { lugares: Map<number, string> };

// Catálogo y lugares son independientes: se piden a la vez con Promise.all
// (cargarEnParalelo) en vez de esperar uno para empezar el otro.
async function pedirDatos(signal: AbortSignal): Promise<Datos> {
  if (fixture === "coste-texto") {
    const json = (await import("./fixtures/catalogo-coste-texto.json")).default;
    return { ...validarCatalogo(json), lugares: new Map() };
  }
  const [catalogo, lugares] = await cargarEnParalelo<unknown, unknown>([API + "/catalogo", API + "/lugares"], signal);
  const { results } = lugaresSchema.parse(lugares);
  return { ...validarCatalogo(catalogo), lugares: new Map(results.map(({ id, nombre }) => [id, nombre])) };
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Datos>>(cargando());
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const onReclutar = (heroe: Heroe) => setEquipo(actual => reclutar(actual, heroe));
  const onRetirar = (id: number) => setEquipo(actual => retirar(actual, id));
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [verBriefing, setVerBriefing] = useState(false);

  const peticion = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    peticion.current = controller;
    setCatalogo(cargando());
    pedirDatos(controller.signal)
      .then(datos => setCatalogo(listo(datos)))
      .catch((e: unknown) => {
        // Una cancelación al desmontar o al reintentar no es un error que mostrar.
        if (fueCancelada(e) || controller.signal.aborted) return;
        setCatalogo(conError(e instanceof Error ? e.message : String(e)));
      });
    // Limpieza: si el efecto se repite (Reintentar) o el componente se desmonta,
    // la petición anterior se aborta y su respuesta ya no puede pisar el estado nuevo.
    return () => controller.abort();
  }, [intento]);

  const cancelarCarga = () => {
    peticion.current?.abort();
    setCatalogo(conError("Carga cancelada. Puedes reintentar."));
  };

  const visibles = catalogo.estado === "listo" ? filtrarHeroes(catalogo.datos.heroes, busqueda) : [];
  const mision = catalogo.estado === "listo" ? catalogo.datos.misiones[0] : undefined;
  const etiqueta = etiquetaMision(mision);
  const resumen = resumirEquipo(equipo);

  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO · Central de héroes</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <div><p role="status">Buscando héroes…</p><button type="button" onClick={cancelarCarga}>Cancelar carga</button></div>}
    {catalogo.estado === "error" && <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <section className="mision" aria-label="Misión activa">
        <p className="kicker">Misión activa</p>
        <h2>{etiqueta.nombre} · {etiqueta.presupuesto} créditos</h2>
        {mision?.lugarId !== undefined && <p>Lugar: {catalogo.datos.lugares.get(mision.lugarId) ?? "desconocido"}</p>}
        <button type="button" onClick={() => setVerBriefing(v => !v)} aria-expanded={verBriefing}>{verBriefing ? "Ocultar briefing" : "Ver briefing"}</button>
        {verBriefing && mision && <Suspense fallback={<p role="status">Cargando briefing…</p>}><BriefingMision mision={mision} /></Suspense>}
      </section>
      <h2>{catalogo.datos.heroes.length} héroes disponibles</h2>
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
