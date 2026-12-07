import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { BotonActualizar } from "../../components/BotonActualizar";
import { todosLosHeroes } from "../../lib/catalogo";

// Se renderiza en cada solicitud: el HTML inicial trae los héroes frescos de la API.
export const dynamic = "force-dynamic";

// Catálogo completo. Componente de servidor: recorre las páginas de /heroes con
// obtenerHeroes (paso 17) y pasa los héroes a un componente cliente que filtra.
export default async function Catalogo() {
  const heroes = await todosLosHeroes();
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <BotonActualizar />
      <FiltrosCatalogo heroes={heroes} />
    </main>
  );
}
