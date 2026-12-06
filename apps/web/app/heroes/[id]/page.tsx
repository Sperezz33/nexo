import Link from "next/link";
import { notFound } from "next/navigation";
import { heroeSchema } from "../../../../../packages/dominio/esquemas";
import { estadisticas } from "../../../../../packages/dominio/resumir";
import { API_NEXO } from "../../../lib/config";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta funciona al abrirla o recargarla directamente porque
// el servidor consulta la API con el id del segmento dinámico.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  const respuesta = await fetch(`${API_NEXO}/heroes/${numero}`, { cache: "no-store" });
  if (respuesta.status === 404) notFound();
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar el héroe ${numero}`);
  const heroe = heroeSchema.parse(await respuesta.json());
  const { arte } = heroe;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente {heroe.id}</p>
      <h1>{heroe.nombre}</h1>
      <div className="expediente">
        {arte && (
          <div
            className="retrato"
            role="img"
            aria-label={`Retrato de ${heroe.nombre}`}
            style={{
              backgroundImage: `url(${arte.retrato})`,
              backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
              backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
            }}
          />
        )}
        <div>
          <p>
            Rol: <strong>{heroe.rol}</strong> · Coste: <strong>{heroe.coste} créditos</strong>
          </p>
          <dl className="estadisticas">
            {estadisticas(heroe).map(([nombre, valor]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </main>
  );
}
