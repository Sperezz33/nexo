import type { Heroe } from "../../../packages/dominio/tipos";
import { estadisticas } from "../../../packages/dominio/resumir";

type Props = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
  seleccionada?: boolean;
};

// Tarjeta de un héroe del catálogo. Solo recibe datos y avisa al padre con onReclutar:
// no hace peticiones ni guarda estado propio, así se puede reutilizar en la app Next.js.
export function TarjetaHeroe({ heroe, onReclutar, seleccionada = false }: Props) {
  const { arte } = heroe;
  return (
    <article className={seleccionada ? "seleccionada" : undefined}>
      {arte && (
        <div
          className="retrato"
          role="img"
          aria-label={heroe.nombre}
          style={{
            backgroundImage: `url(${arte.retrato})`,
            backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
            backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
          }}
        />
      )}
      <div className="ficha">
        <small>{heroe.rol}</small>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>
        <dl className="estadisticas">
          {estadisticas(heroe).map(([nombre, valor]) => (
            <div key={nombre}>
              <dt>{nombre}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => onReclutar(heroe)} aria-pressed={seleccionada}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
