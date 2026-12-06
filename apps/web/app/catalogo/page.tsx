import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { catalogoValidado } from "../../lib/catalogo";

// Catálogo completo. Componente de servidor: carga los datos con cache "no-store"
// (HTML inicial ya trae los 18 héroes) y pasa los héroes a un componente cliente que filtra.
export default async function Catalogo() {
  const { heroes } = await catalogoValidado();
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} />
    </main>
  );
}
