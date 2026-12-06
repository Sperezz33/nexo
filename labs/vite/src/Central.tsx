import { lazy, Suspense, useState } from "react";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./EquipoContext";

// Import dinámico: el briefing solo se descarga cuando alguien lo abre. En el build
// aparece como un chunk aparte (BriefingMision-*.js) que no está en la carga inicial.
const BriefingMision = lazy(() => import("./BriefingMision"));

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Catálogo, misión y equipo. Al desmontarse, useCatalogo aborta la petición en curso.
export function Central() {
  const { estado: catalogo, reintentar, cancelar } = useCatalogo(API);
  const { ids, despachar } = useEquipo();
  const [busqueda, setBusqueda] = useState("");
  const [verBriefing, setVerBriefing] = useState(false);

  if (catalogo.estado === "cargando") {
    return <div><p role="status">Buscando héroes…</p><button type="button" onClick={cancelar}>Cancelar carga</button></div>;
  }
  if (catalogo.estado === "error") {
    return <div role="alert"><p>{catalogo.mensaje}</p><button type="button" onClick={reintentar}>Reintentar</button></div>;
  }

  const { heroes, misiones, lugares } = catalogo.datos;
  const visibles = filtrarHeroes(heroes, busqueda);
  const mision = misiones[0];
  const etiqueta = etiquetaMision(mision);
  // Integrantes derivados: IDs del Context + datos del catálogo remoto.
  const equipo = heroes.filter(heroe => ids.includes(heroe.id));
  const resumen = resumirEquipo(equipo);

  return <>
    <section className="mision" aria-label="Misión activa">
      <p className="kicker">Misión activa</p>
      <h2>{etiqueta.nombre} · {etiqueta.presupuesto} créditos</h2>
      {mision?.lugarId !== undefined && <p>Lugar: {lugares.get(mision.lugarId) ?? "desconocido"}</p>}
      <button type="button" onClick={() => setVerBriefing(v => !v)} aria-expanded={verBriefing}>{verBriefing ? "Ocultar briefing" : "Ver briefing"}</button>
      {verBriefing && mision && <Suspense fallback={<p role="status">Cargando briefing…</p>}><BriefingMision mision={mision} /></Suspense>}
    </section>
    <h2>{heroes.length} héroes disponibles</h2>
    <label className="buscador">Buscar por nombre
      <input type="search" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Ej.: Bruma" />
    </label>
    <section className="equipo" aria-label="Tu equipo">
      <h3>Tu equipo · {equipo.length} de {MAXIMO_INTEGRANTES}</h3>
      <p role="status" className="seleccion">{equipo.length === 0 ? "Aún no has reclutado a nadie." : `${resumen.coste} créditos · ${resumen.potencia} de potencia · roles: ${resumen.roles.join(", ")}`}</p>
      <ul>{equipo.map(integrante => (
        <li key={integrante.id}>{integrante.nombre} <button type="button" onClick={() => despachar({ tipo: "retirar", id: integrante.id })}>Retirar</button></li>
      ))}</ul>
      {ids.length > 0 && <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>Vaciar equipo</button>}
    </section>
    {visibles.length === 0 && <p>Ningún héroe coincide con «{busqueda}».</p>}
    <div className="catalogo">{visibles.map(heroe => (
      <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={({ id }) => despachar({ tipo: "añadir", id })} seleccionada={ids.includes(heroe.id)} />
    ))}</div>
  </>;
}
