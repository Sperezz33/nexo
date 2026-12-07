import { lazy, Suspense, useEffect, useState } from "react";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { leerFiltros, serializarFiltros } from "../../../packages/dominio/filtros";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./useEquipo";
import { useMedia } from "./useMedia";
import { potenciaEquipo } from "./potenciaWasm";

// Import dinámico: el briefing solo se descarga cuando alguien lo abre. En el build
// aparece como un chunk aparte (BriefingMision-*.js) que no está en la carga inicial.
const BriefingMision = lazy(() => import("./BriefingMision"));

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Catálogo, misión y equipo. Al desmontarse, useCatalogo aborta la petición en curso.
export function Central() {
  const { estado: catalogo, reintentar, cancelar } = useCatalogo(API);
  const { ids, despachar } = useEquipo();
  // Estado de URL: los filtros se inicializan desde ?nombre=…&rol=… y se escriben de
  // vuelta con replaceState, así el enlace se puede compartir y sobrevive a recargar.
  const [busqueda, setBusqueda] = useState(() => leerFiltros(location.search).nombre);
  const [rol, setRol] = useState(() => leerFiltros(location.search).rol);
  const consulta = serializarFiltros(busqueda, rol);
  useEffect(() => {
    // Conserva los demás parámetros (por ejemplo ?fixture) y solo reescribe los filtros.
    const parametros = new URLSearchParams(location.search);
    new URLSearchParams(consulta).forEach((valor, clave) => parametros.set(clave, valor));
    history.replaceState(null, "", `${location.pathname}?${parametros}`);
  }, [consulta]);
  const [verBriefing, setVerBriefing] = useState(false);
  const calculadora = useMedia();

  const nada = () => {};
  if (catalogo.estado === "cargando") {
    return (
      <div>
        <EstadoCatalogo estado="cargando" heroes={[]} onReintentar={reintentar} onSeleccionar={nada} />
        <button type="button" onClick={cancelar}>
          Cancelar carga
        </button>
      </div>
    );
  }
  if (catalogo.estado === "error") {
    return (
      <EstadoCatalogo
        estado="error"
        heroes={[]}
        error={catalogo.mensaje}
        onReintentar={reintentar}
        onSeleccionar={nada}
      />
    );
  }

  const { heroes, misiones, lugares } = catalogo.datos;
  const roles = [...new Set(heroes.map(heroe => heroe.rol))].sort();
  const visibles = filtrarHeroes(heroes, busqueda).filter(heroe => rol === "" || heroe.rol === rol);
  const mision = misiones[0];
  const etiqueta = etiquetaMision(mision);
  // Integrantes derivados: IDs del Context + datos del catálogo remoto.
  const equipo = heroes.filter(heroe => ids.includes(heroe.id));
  const resumen = resumirEquipo(equipo);
  // Paso 24: la potencia se calcula con la media de potencia.wasm (o el respaldo JS).
  const potencia = calculadora ? potenciaEquipo(equipo, calculadora.media) : resumen.potencia;

  return (
    <>
      <section className="mision" aria-label="Misión activa">
        <p className="kicker">Misión activa</p>
        <h2>
          {etiqueta.nombre} · {etiqueta.presupuesto} créditos
        </h2>
        {mision?.lugarId !== undefined && <p>Lugar: {lugares.get(mision.lugarId) ?? "desconocido"}</p>}
        <button type="button" onClick={() => setVerBriefing(v => !v)} aria-expanded={verBriefing}>
          {verBriefing ? "Ocultar briefing" : "Ver briefing"}
        </button>
        {verBriefing && mision && (
          <Suspense fallback={<p role="status">Cargando briefing…</p>}>
            <BriefingMision mision={mision} />
          </Suspense>
        )}
      </section>
      <h2>{heroes.length} héroes disponibles</h2>
      <label className="buscador">
        Buscar por nombre
        <input
          type="search"
          value={busqueda}
          onChange={evento => setBusqueda(evento.target.value)}
          placeholder="Ej.: Bruma"
        />
      </label>
      <label className="buscador">
        Rol
        <select value={rol} onChange={evento => setRol(evento.target.value)}>
          <option value="">Todos</option>
          {roles.map(nombre => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>
      </label>
      <p>
        <a href={`${location.pathname}?${consulta}`}>Compartir filtros</a>
      </p>
      <section className="equipo" aria-label="Tu equipo">
        <h3>
          Tu equipo · {equipo.length} de {MAXIMO_INTEGRANTES}
        </h3>
        <p role="status" className="seleccion">
          {equipo.length === 0
            ? "Aún no has reclutado a nadie."
            : `${resumen.coste} créditos · ${potencia} de potencia · roles: ${resumen.roles.join(", ")}`}
        </p>
        <p className="motor">
          Potencia calculada con {calculadora?.origen ?? "JavaScript (cargando WebAssembly…)"}
          {calculadora?.aviso && ` · respaldo activo: ${calculadora.aviso}`}
        </p>
        <ul>
          {equipo.map(integrante => (
            <li key={integrante.id}>
              {integrante.nombre}{" "}
              <button type="button" onClick={() => despachar({ tipo: "retirar", id: integrante.id })}>
                Retirar
              </button>
            </li>
          ))}
        </ul>
        {ids.length > 0 && (
          <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>
            Vaciar equipo
          </button>
        )}
      </section>
      <h3>Reclutar rápido</h3>
      <EstadoCatalogo
        estado="listo"
        heroes={visibles}
        onReintentar={reintentar}
        onSeleccionar={id => despachar({ tipo: "añadir", id })}
      />
      <div className="catalogo">
        {visibles.map(heroe => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            onReclutar={({ id }) => despachar({ tipo: "añadir", id })}
            seleccionada={ids.includes(heroe.id)}
          />
        ))}
      </div>
    </>
  );
}
