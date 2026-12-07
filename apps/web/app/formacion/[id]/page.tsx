import Link from "next/link";
import { notFound } from "next/navigation";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { BriefingMision } from "../../../components/BriefingMision";
import { catalogoValidado } from "../../../lib/catalogo";
import { consultarMision } from "../../../lib/consultas";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId <= 0) notFound();
  // Catálogo (REST) y briefing (GraphQL, solo los campos que muestra) en paralelo.
  const [{ heroes, misiones }, briefing] = await Promise.all([
    catalogoValidado(),
    consultarMision(misionId).catch((error: { status?: number }) => {
      if (error?.status === 404) notFound();
      throw error;
    }),
  ]);
  const mision = misiones.find(m => m.id === misionId);
  if (!mision) notFound();

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · {mision.nombre}</h1>
      <BriefingMision
        briefing={briefing}
        presupuesto={mision.presupuesto}
        objetivo={mision.objetivo}
        roles={mision.rolesRequeridos}
      />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo heroes={heroes} />
        </section>
        <PanelEquipo mision={mision} heroes={heroes} />
      </div>
    </main>
  );
}
