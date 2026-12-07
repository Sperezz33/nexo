import { useState } from "react";
import { Central } from "./Central";
import { EquipoProveedor } from "./EquipoContext";
import { useEquipo } from "./useEquipo";

function ResumenOculto() {
  const { ids } = useEquipo();
  return (
    <p className="superficie">
      Catálogo oculto. Tu equipo tiene {ids.length} {ids.length === 1 ? "héroe" : "héroes"}.
    </p>
  );
}

export function App() {
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);

  // El proveedor está por encima de Central: si el catálogo se oculta y se vuelve
  // a mostrar, el equipo se conserva aunque la carga empiece de nuevo.
  return (
    <EquipoProveedor>
      <main>
        <header className="superficie">
          <p className="kicker">RETO 04 / MI LABORATORIO</p>
          <h1>NEXO · Central de héroes</h1>
          <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
          {/* Desmontar Central durante una carga lenta aborta su petición (ver Network). */}
          <button
            type="button"
            className="boton-primario"
            onClick={() => setMostrarCatalogo(v => !v)}
            aria-pressed={!mostrarCatalogo}
          >
            {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
          </button>
        </header>
        {mostrarCatalogo ? <Central /> : <ResumenOculto />}
      </main>
    </EquipoProveedor>
  );
}
