import React from "react";

export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

// Componente de presentación para los cuatro estados del catálogo. Solo lee props
// (nunca las modifica) y avisa al padre por callbacks.
// - cargando: role="status" para que un lector de pantalla anuncie la espera.
// - error: role="alert" con el mensaje recibido y un botón para reintentar.
// - listo sin datos: estado vacío explícito, no una lista en blanco.
// - listo con datos: un <button> por héroe, usable con ratón y con teclado (Tab + Enter).
export function EstadoCatalogo(props: Props) {
  const { estado, heroes, error, onReintentar, onSeleccionar } = props;

  if (estado === "cargando") {
    return (
      <p role="status" className="estado-catalogo">
        Buscando héroes…
      </p>
    );
  }

  if (estado === "error") {
    return (
      <div role="alert" className="estado-catalogo">
        <p>{error ?? "No pudimos cargar el catálogo."}</p>
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (heroes.length === 0) {
    return <p className="estado-catalogo">Sin héroes</p>;
  }

  return (
    <ul className="estado-catalogo lista-rapida" aria-label="Acceso rápido">
      {heroes.map(heroe => (
        <li key={heroe.id}>
          <button type="button" onClick={() => onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
