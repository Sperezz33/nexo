import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { TarjetaHeroe } from "../../components/TarjetaHeroe";
import { validarCatalogo } from "../../../../packages/dominio/esquemas";
import { API_NEXO } from "../../lib/config";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo() {
  const respuesta = await fetch(`${API_NEXO}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar el catálogo`);
  const { heroes } = validarCatalogo(await respuesta.json());
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <ul className="rejilla-heroes" aria-label="Héroes">
        {heroes.map(heroe => (
          <li key={heroe.id}>
            <TarjetaHeroe heroe={heroe} />
          </li>
        ))}
      </ul>
    </main>
  );
}
