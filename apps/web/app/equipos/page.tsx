import { MisEquipos } from "../../components/MisEquipos";
import { Pendiente } from "../../components/Pendiente";
import { catalogoValidado } from "../../lib/catalogo";

// Equipos y asignaciones guardados en la API. El servidor trae héroes y misiones
// (públicos) para mostrar nombres; los datos privados los pide MisEquipos en el
// navegador con el token en memoria de useSesion().
export default async function PaginaEquipos() {
  const { heroes, misiones } = await catalogoValidado();
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <MisEquipos heroes={heroes} misiones={misiones} />
      <Pendiente pasos={[21, 26]} titulo="Validación de dominio y caché">
        Valida cada equipo con interpretarEquipo (paso 21) y aplica la estrategia de caché del paso 26.
      </Pendiente>
    </main>
  );
}
