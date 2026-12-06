"use client";

import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { TarjetaHeroe } from "./TarjetaHeroe";

type Props = {
  heroes: Heroe[];
};

// Búsqueda por nombre y filtro por rol sobre los héroes que entrega el servidor.
// Los filtros viven en la URL (paso 11): un enlace compartido abre la misma vista.
export function FiltrosCatalogo({ heroes }: Props) {
  const parametros = useSearchParams();
  const ruta = usePathname();
  const [nombre, setNombre] = useState(parametros.get("nombre") ?? "");
  const [rol, setRol] = useState(parametros.get("rol") ?? "");

  const roles = useMemo(() => [...new Set(heroes.map(heroe => heroe.rol))].sort(), [heroes]);
  const visibles = filtrarHeroes(heroes, nombre).filter(heroe => rol === "" || heroe.rol === rol);

  // replaceState de Next.js: actualiza la URL sin volver a pedir la página al servidor.
  const actualizar = (nuevoNombre: string, nuevoRol: string) => {
    setNombre(nuevoNombre);
    setRol(nuevoRol);
    window.history.replaceState(null, "", `${ruta}?${serializarFiltros(nuevoNombre, nuevoRol)}`);
  };

  return (
    <section aria-label="Búsqueda y filtros">
      <div className="campo">
        <label htmlFor="buscar-heroe">Buscar héroe</label>
        <input
          id="buscar-heroe"
          type="search"
          value={nombre}
          onChange={evento => actualizar(evento.target.value, rol)}
        />
      </div>
      <div className="campo">
        <label htmlFor="filtrar-rol">Rol</label>
        <select id="filtrar-rol" value={rol} onChange={evento => actualizar(nombre, evento.target.value)}>
          <option value="">Todos</option>
          {roles.map(opcion => (
            <option key={opcion} value={opcion}>
              {opcion}
            </option>
          ))}
        </select>
      </div>
      <p role="status">
        {visibles.length} de {heroes.length} héroes
      </p>
      {visibles.length === 0 ? (
        <p>Sin héroes</p>
      ) : (
        <ul className="rejilla-heroes" aria-label="Héroes">
          {visibles.map(heroe => (
            <li key={heroe.id}>
              <TarjetaHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
