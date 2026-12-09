import { MisEquipos } from "../../components/MisEquipos";
import { catalogoValidado } from "../../lib/catalogo";

// Equipos y asignaciones guardados en la API. El servidor trae héroes y misiones
// (públicos) para mostrar nombres; los datos privados los pide MisEquipos en el
// navegador con el token en memoria de useSesion().
// Caché: el catálogo público sale de la caché del servidor (lib/cacheCatalogo.ts);
// los equipos son privados, se piden con no-store y se vuelven a consultar tras cada cambio.
export default async function PaginaEquipos() {
  const { heroes, misiones } = await catalogoValidado();
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <MisEquipos heroes={heroes} misiones={misiones} />
    </main>
  );
}
