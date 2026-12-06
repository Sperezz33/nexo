import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { reclutar, retirar } from "../../../packages/dominio/reclutar";
import { Central } from "./Central";

export function App() {
  // El equipo vive aquí, por encima de Central: si el catálogo se oculta y se vuelve
  // a mostrar, el equipo se conserva aunque la carga empiece de nuevo.
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const onReclutar = (heroe: Heroe) => setEquipo(actual => reclutar(actual, heroe));
  const onRetirar = (id: number) => setEquipo(actual => retirar(actual, id));

  return <main>
    <header>
      <p>RETO 04 / MI LABORATORIO</p>
      <h1>NEXO · Central de héroes</h1>
      <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      {/* Desmontar Central durante una carga lenta aborta su petición (ver Network). */}
      <button type="button" onClick={() => setMostrarCatalogo(v => !v)} aria-pressed={!mostrarCatalogo}>
        {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>
    </header>
    {mostrarCatalogo
      ? <Central equipo={equipo} onReclutar={onReclutar} onRetirar={onRetirar} />
      : <p>Catálogo oculto. Tu equipo tiene {equipo.length} {equipo.length === 1 ? "héroe" : "héroes"}.</p>}
  </main>;
}
